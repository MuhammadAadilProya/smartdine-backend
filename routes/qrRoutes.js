import express from 'express';
import { getQRCode } from '../controllers/qrController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getQRCode); // admin only

export default router;
