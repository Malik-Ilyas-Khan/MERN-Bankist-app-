
import User from '../models/user.js';
import Transaction from '../models/Transaction.js';

import {
  generateUniqueAccountNumber,
  sendTokenCookie,
} from '../utils/generateTokenAndAccount.js';

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  accountNumber: user.accountNumber,
  balance: user.balance,
  interestRate: user.interestRate,
  accountStatus: user.accountStatus,
  createdAt: user.createdAt,
});

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      pin,
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !confirmPassword ||
      !pin
    ) {
      return res.status(400).json({
        message: 'All required fields must be provided.',
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        message: 'Name must contain at least 2 characters.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match.',
      });
    }

    if (!/^\d{4,6}$/.test(String(pin))) {
      return res.status(400).json({
        message: 'Account PIN must be 4 to 6 digits.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const accountNumber = await generateUniqueAccountNumber();

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.trim() : '',
      password,
      accountPinHash: String(pin),
      accountNumber,
      balance: 500,
      accountStatus: 'ACTIVE',
    });

    await Transaction.create({
      user: user._id,
      transactionType: 'DEPOSIT',
      amount: 500,
      description: 'Account Opening Deposit',
      referenceNumber: `TXN-${Date.now()}-${Math.floor(
        Math.random() * 10000
      )}`,
      status: 'COMPLETED',
    });

    sendTokenCookie(res, user._id);

    return res.status(201).json({
      message: 'Account registered successfully.',
      user: sanitizeUser(user),
    });

  } catch (error) {
    console.error('REGISTRATION ERROR:', error);

    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message;

      return res.status(400).json({
        message: firstError || 'Invalid registration information.',
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with these details already exists.',
      });
    }

    return res.status(500).json({
      message: 'Server error during registration.',
    });
  }
};

// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    if (user.accountStatus !== 'ACTIVE') {
      return res.status(403).json({
        message: `This account is currently ${user.accountStatus} and cannot be accessed.`,
      });
    }

    sendTokenCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: sanitizeUser(user),
    });

  } catch (error) {
    console.error('LOGIN ERROR:', error);

    return res.status(500).json({
      message: 'Server error during login.',
    });
  }
};

// LOGOUT USER
export const logoutUser = (req, res) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.clearCookie('bank_jwt', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// GET CURRENT USER
export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      });
    }

    const transactions = await Transaction.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      user: sanitizeUser(req.user),
      transactions,
    });

  } catch (error) {
    console.error('GET CURRENT USER ERROR:', error);

    return res.status(500).json({
      message: 'Failed to retrieve user profile.',
    });
  }
};
