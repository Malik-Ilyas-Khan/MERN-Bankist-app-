
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.bank_jwt;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated. Please log in.',
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error('JWT_SECRET is missing from environment variables.');

      return res.status(500).json({
        success: false,
        message: 'Authentication configuration error.',
      });
    }

    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account associated with this session was not found.',
      });
    }

    if (user.accountStatus !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: `Access denied. Your account is ${user.accountStatus}.`,
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error('AUTHENTICATION ERROR:', error.message);

    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message:
        'Forbidden: Administrator privileges are required for this operation.',
    });
  }

  next();
};
