
import express from 'express';
import { closeAccount } from '../controllers/accountController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/close', protect, closeAccount);

export default router;
