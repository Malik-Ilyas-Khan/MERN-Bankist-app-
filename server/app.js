
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
// import loanRoutes from './routes/loanRoutes.js';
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

// Trust proxy for Render deployment
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// CORS configuration
const allowedOrigins = (
  process.env.CLIENT_URL || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS policy'));
    },
    credentials: true,
  })
);

// Body parsing and cookies
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

// General API rate limiter
app.use('/', generalApiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/auth', authLimiter, authRoutes);
app.use('/transactions', sensitiveTxLimiter, transactionRoutes);
// app.use('/api/loans', sensitiveTxLimiter, loanRoutes);
app.use('/account', sensitiveTxLimiter, accountRoutes);
app.use('/admin', adminRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
