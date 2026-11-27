
import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    counterpartyName: {
      type: String,
      default: '',
    },
    counterpartyAccount: {
      type: String,
      default: '',
    },
    amount: {
      type: Number,
      required: true,
    },
    transactionType: {
      type: String,
      enum: [
        'TRANSFER_SENT',
        'TRANSFER_RECEIVED',
        'DEPOSIT',
        'WITHDRAWAL',
      ],
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['COMPLETED', 'PENDING', 'FAILED'],
      default: 'COMPLETED',
    },
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    idempotencyKey: {
      type: String,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate transfer execution for the same user and key.
transactionSchema.index(
  { user: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: 'string' },
    },
  }
);

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
