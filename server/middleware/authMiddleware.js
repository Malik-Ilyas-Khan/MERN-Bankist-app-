
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.bank_jwt;

    if (!token) {
      return res.status(401).json({
        message: 'Not authorized. Please log in.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: 'Account no longer exists.',
      });
    }

    if (user.accountStatus !== 'ACTIVE') {
      const isProd = process.env.NODE_ENV === 'production';

      res.cookie('bank_jwt', '', {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        expires: new Date(0),
      });

      return res.status(403).json({
        message: `Access denied. Your account is ${user.accountStatus}.`,
      });
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired session. Please log in again.',
    });
  }
};


export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      message:
        'Forbidden: Administrator privileges are required for this operation.',
    });
  }

  next();
};
