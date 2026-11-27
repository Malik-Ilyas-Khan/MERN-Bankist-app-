
import mongoose from 'mongoose';
import crypto from 'crypto';

import User from '../models/user.js';
import Transaction from '../models/Transaction.js';

const MAX_PIN_ATTEMPTS = 5;
const PIN_LOCK_MINUTES = 15;

// Generate unique transaction reference.
const generateRefNumber = (prefix = 'TXN') => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();

  return `${prefix}-${timestamp}-${random}`;
};

// Find recipient using their unique account number.
const findRecipient = async (accountNumber, senderId) => {
  const cleaned = String(accountNumber || '').trim();

  if (!/^\d{12}$/.test(cleaned)) {
    return {
      error: 'Please enter a valid 12-digit account number.',
      status: 400,
    };
  }

  const recipient = await User.findOne({
    accountNumber: cleaned,
  });

  if (!recipient) {
    return {
      error: 'No account found with this account number.',
      status: 404,
    };
  }

  if (recipient._id.equals(senderId)) {
    return {
      error: 'You cannot transfer money to your own account.',
      status: 400,
    };
  }

  if (recipient.accountStatus !== 'ACTIVE') {
    return {
      error: 'Recipient account is currently inactive.',
      status: 400,
    };
  }

  return { recipient };
};

// POST /api/transactions/verify-recipient
// Private
export const verifyRecipient = async (req, res) => {
  try {
    const { accountNumber } = req.body;

    const result = await findRecipient(
      accountNumber,
      req.user._id
    );

    if (result.error) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const { recipient } = result;

    return res.status(200).json({
      status: 'VERIFIED',
      recipient: {
        name: recipient.name,
        accountNumber: recipient.accountNumber,
        maskedAccount: `••••${recipient.accountNumber.slice(-4)}`,
      },
    });
  } catch (error) {
    console.error('Recipient verification error:', error);

    return res.status(500).json({
      message: 'Error verifying recipient account.',
    });
  }
};

// POST /api/transactions/transfer
// Private
export const transferMoney = async (req, res) => {
  let session;

  try {
    const {
      recipientAccountNumber,
      amount,
      pin,
      idempotencyKey,
    } = req.body;

    const numericAmount = Number(amount);

    // 1. Validate amount.
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      return res.status(400).json({
        message: 'Enter a valid amount with up to two decimal places.',
      });
    }

    // 2. Validate recipient account number.
    if (!/^\d{12}$/.test(String(recipientAccountNumber || ''))) {
      return res.status(400).json({
        message: 'A valid 12-digit recipient account number is required.',
      });
    }

    // 3. Validate PIN.
    if (!pin || !/^\d{4,6}$/.test(String(pin))) {
      return res.status(400).json({
        message: 'Please enter your valid 4–6 digit account PIN.',
      });
    }

    // 4. Validate idempotency key.
    if (
      typeof idempotencyKey !== 'string' ||
      !idempotencyKey.trim() ||
      idempotencyKey.length > 128
    ) {
      return res.status(400).json({
        message: 'Missing or invalid transaction idempotency key.',
      });
    }

    const senderId = req.user._id;

    // 5. Check for an already completed transfer.
    const existingTx = await Transaction.findOne({
      user: senderId,
      idempotencyKey,
      transactionType: 'TRANSFER_SENT',
    });

    if (existingTx) {
      const freshUser = await User.findById(senderId);

      if (!freshUser) {
        return res.status(404).json({
          message: 'Sender account not found.',
        });
      }

      const transactions = await Transaction.find({
        user: senderId,
      })
        .sort({ createdAt: 1 })
        .lean();

      return res.status(200).json({
        status: 'SUCCESS',
        message: 'Money transferred successfully!',
        balance: freshUser.balance,
        transactions,
        referenceNumber: existingTx.referenceNumber,
      });
    }

    // 6. Load sender and PIN security fields.
    const sender = await User.findById(senderId).select(
      '+accountPinHash +failedPinAttempts +pinLockedUntil'
    );

    if (!sender || sender.accountStatus !== 'ACTIVE') {
      return res.status(403).json({
        message: 'Your account is not active for transactions.',
      });
    }

    // 7. Check PIN lock.
    if (
      sender.pinLockedUntil &&
      sender.pinLockedUntil > new Date()
    ) {
      const minutesLeft = Math.ceil(
        (sender.pinLockedUntil - new Date()) / 60000
      );

      return res.status(429).json({
        message: `Too many incorrect PIN attempts. Transfers locked for ${minutesLeft} minute(s).`,
      });
    }

    // 8. Verify PIN.
    const isPinValid = await sender.comparePin(pin);

    if (!isPinValid) {
      sender.failedPinAttempts =
        (sender.failedPinAttempts || 0) + 1;

      if (sender.failedPinAttempts >= MAX_PIN_ATTEMPTS) {
        sender.pinLockedUntil = new Date(
          Date.now() + PIN_LOCK_MINUTES * 60 * 1000
        );

        sender.failedPinAttempts = 0;

        await sender.save();

        return res.status(429).json({
          message: `Incorrect PIN. Transfers locked for ${PIN_LOCK_MINUTES} minutes.`,
        });
      }

      await sender.save();

      const remaining =
        MAX_PIN_ATTEMPTS - sender.failedPinAttempts;

      return res.status(401).json({
        message: `Incorrect account PIN. ${remaining} attempt(s) remaining.`,
      });
    }

    // Reset failed attempts after successful PIN verification.
    if (
      sender.failedPinAttempts > 0 ||
      sender.pinLockedUntil
    ) {
      sender.failedPinAttempts = 0;
      sender.pinLockedUntil = null;

      await sender.save();
    }

    // 9. Find recipient again on the server.
    // Never trust recipient details sent by the frontend.
    const recipientResult = await findRecipient(
      recipientAccountNumber,
      sender._id
    );

    if (recipientResult.error) {
      return res.status(recipientResult.status).json({
        message: recipientResult.error,
      });
    }

    const recipient = recipientResult.recipient;

    // 10. Start atomic MongoDB transaction.
    session = await mongoose.startSession();

    let updatedSenderBalance = 0;
    let updatedRecipientBalance = 0;
    let senderReference = '';

    await session.withTransaction(async () => {
      // Always read the latest account balances.
      const txSender = await User.findById(sender._id)
        .session(session);

      const txRecipient = await User.findById(recipient._id)
        .session(session);

      if (!txSender || txSender.accountStatus !== 'ACTIVE') {
        throw new Error('SENDER_INACTIVE');
      }

      if (
        !txRecipient ||
        txRecipient.accountStatus !== 'ACTIVE'
      ) {
        throw new Error('RECIPIENT_INACTIVE');
      }

      // 11. Check available balance inside the transaction.
      if (Number(txSender.balance) < numericAmount) {
        throw new Error('INSUFFICIENT_FUNDS');
      }

      // 12. Deduct money from sender.
      txSender.balance = Number(
        (Number(txSender.balance) - numericAmount).toFixed(2)
      );

      // 13. Add money to recipient.
      txRecipient.balance = Number(
        (Number(txRecipient.balance) + numericAmount).toFixed(2)
      );

      // 14. Save both account balances atomically.
      await txSender.save({ session });
      await txRecipient.save({ session });

      
// 15. Generate separate unique references.
senderReference = generateRefNumber('TRF');

const recipientReference = generateRefNumber('RCV');

// 16. Create both transaction records.
await Transaction.create(
  [
    {
      user: txSender._id,
      transactionType: 'TRANSFER_SENT',
      amount: -numericAmount,
      description: `Transfer to ${txRecipient.name}`,
      referenceNumber: senderReference,
      idempotencyKey,
      status: 'COMPLETED',
    },
    {
      user: txRecipient._id,
      transactionType: 'TRANSFER_RECEIVED',
      amount: numericAmount,
      description: `Transfer from ${txSender.name}`,
      referenceNumber: recipientReference,
      status: 'COMPLETED',
    },
  ],
  {
    session,
    ordered: true,
  }
);

updatedSenderBalance = txSender.balance;
updatedRecipientBalance = txRecipient.balance;
});

    // 17. Fetch updated sender transaction history.
    const transactions = await Transaction.find({
      user: sender._id,
    })
      .sort({ createdAt: 1 })
      .lean();

    // 18. Return successful result.
    return res.status(200).json({
      status: 'SUCCESS',
      message: 'Money transferred successfully!',
      referenceNumber: senderReference,
      balance: updatedSenderBalance,

      recipient: {
        name: recipient.name,
        accountNumber: recipient.accountNumber,
        balance: updatedRecipientBalance,
      },

      transactions,
    });

  } catch (error) {
    console.error('Money transfer error:', error);

    if (error.message === 'INSUFFICIENT_FUNDS') {
      return res.status(400).json({
        message: 'Insufficient account balance for this transfer.',
      });
    }

    if (error.message === 'SENDER_INACTIVE') {
      return res.status(403).json({
        message: 'Your account is not active for transactions.',
      });
    }

    if (error.message === 'RECIPIENT_INACTIVE') {
      return res.status(400).json({
        message: 'Recipient account is inactive.',
      });
    }

    // Check whether a concurrent request already completed the transfer.
    if (error.code === 11000 && req.body?.idempotencyKey) {
      const existingTx = await Transaction.findOne({
        user: req.user._id,
        idempotencyKey: req.body.idempotencyKey,
        transactionType: 'TRANSFER_SENT',
      });

      if (existingTx) {
        const freshUser = await User.findById(req.user._id);

        const transactions = await Transaction.find({
          user: req.user._id,
        })
          .sort({ createdAt: 1 })
          .lean();

        return res.status(200).json({
          status: 'SUCCESS',
          message: 'Money transferred successfully!',
          balance: freshUser.balance,
          transactions,
          referenceNumber: existingTx.referenceNumber,
        });
      }
    }

    return res.status(500).json({
      message:
        'Transfer failed. Please check your connection and transaction status before trying again.',
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET /api/transactions
// Private
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
    })
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      balance: req.user.balance,
      transactions,
    });

  } catch (error) {
    console.error('Transaction history error:', error);

    return res.status(500).json({
      message: 'Failed to load transaction history.',
    });
  }
};
