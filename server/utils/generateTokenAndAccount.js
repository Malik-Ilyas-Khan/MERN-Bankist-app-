import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/user.js';

export const generateUniqueAccountNumber = async () => {
  let accountNumber;
  let exists = true;

  while (exists) {
    const randomPart = crypto.randomInt(10000000, 99999999);
    accountNumber = `4001${randomPart}`;

    const existingUser = await User.findOne({
      accountNumber,
    }).lean();

    if (!existingUser) {
      exists = false;
    }
  }

  return accountNumber;
};

export const sendTokenCookie = (res, userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing from environment variables.');
  }

  const token = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );

  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('bank_jwt', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};