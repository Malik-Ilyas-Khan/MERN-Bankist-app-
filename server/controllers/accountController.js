
import User from '../models/user.js';

// @desc Close user account after name and PIN verification
// @route POST /api/account/close
// @access Private

export const closeAccount = async (req, res) => {
  try {
    const { name, pin } = req.body;

    if (!name?.trim() || !pin) {
      return res.status(400).json({
        message: 'Account name and security PIN are required.',
      });
    }

    if (!/^\d{4,6}$/.test(String(pin))) {
      return res.status(400).json({
        message: 'Please enter a valid 4–6 digit PIN.',
      });
    }

    const user = await User.findById(req.user._id).select(
      '+accountPinHash'
    );

    if (!user) {
      return res.status(404).json({
        message: 'User account not found.',
      });
    }

    // Verify account name (case-insensitive)
    const enteredName = String(name).trim().toLowerCase();
    const registeredName = String(user.name).trim().toLowerCase();

    if (enteredName !== registeredName) {
      return res.status(401).json({
        message: 'Invalid account name. Please enter your registered name.',
      });
    }

    // Verify security PIN
    const isPinValid = await user.comparePin(String(pin));

    if (!isPinValid) {
      return res.status(401).json({
        message: 'Invalid security PIN. Please try again.',
      });
    }

    // Prevent closing an already closed account
    if (user.accountStatus === 'CLOSED') {
      return res.status(400).json({
        message: 'This account is already closed.',
      });
    }

    // Soft-close the account and preserve its records
    user.accountStatus = 'CLOSED';
    user.closedAt = new Date();
    user.closureReason = 'Closed by account holder';

    await user.save();

    // Revoke the login cookie
    const isProd = process.env.NODE_ENV === 'production';

    res.clearCookie('bank_jwt', {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      message: 'Your banking account has been successfully closed.',
    });
  } catch (error) {
    console.error('Account closure error:', error);

    return res.status(500).json({
      message: 'Server error while closing account.',
    });
  }
};
