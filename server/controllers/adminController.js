
import crypto from 'crypto';
import User from '../models/user.js';
import Transaction from '../models/Transaction.js';

export const getAdminOverview = async (req, res) => {
  try {
    const [users, transactions] = await Promise.all([
      User.find({})
        .sort({ createdAt: -1 })
        .lean(),

      Transaction.find({})
        .populate('user', 'name accountNumber')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    ]);

    const closedAccounts = users.filter(
      (user) => user.accountStatus === 'CLOSED'
    );

    return res.status(200).json({
      users,
      transactions,
      closedAccounts,
    });
  } catch (error) {
    console.error('Admin overview error:', error);

    return res.status(500).json({
      message: 'Failed to load administrator dashboard.',
    });
  }
};
