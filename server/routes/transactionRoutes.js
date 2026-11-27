
import express from 'express';

import {
  verifyRecipient,
  transferMoney,
  getTransactions,
} from '../controllers/transactionController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getTransactions);
router.post('/verify-recipient', protect, verifyRecipient);
router.post('/transfer', protect, transferMoney);

export default router;
