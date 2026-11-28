
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

import {
  generalApiLimiter,
  authLimiter,
  sensitiveTxLimiter,
} from './middleware/rateLimiters.js';

import {
  notFound,
  errorHandler,
} from './middleware/errorMiddleware.js';

dotenv.config({ path: './configue.env' });

const app = express();

app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin.replace(/\/$/, ''))
      ) {
        return callback(null, true);
      }

      console.error('Blocked CORS origin:', origin);

      return callback(
        new Error('Not allowed by CORS policy')
      );
    },
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: true }));

// Parse cookies before authentication routes
app.use(cookieParser());

// Rate limiting
app.use('/', generalApiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/auth', authLimiter, authRoutes);

app.use(
  '/transactions',
  sensitiveTxLimiter,
  transactionRoutes
);

app.use(
  '/account',
  sensitiveTxLimiter,
  accountRoutes
);

app.use('/admin', adminRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;