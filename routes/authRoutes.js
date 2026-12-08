import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { registerRules, loginRules } from '../validators/index.js';

const router = express.Router();

// Register `protect` ke peeche hai — warna koi bhi bahar se apna admin
// account bana kar poora panel khol leta
router.post('/register', protect, registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', protect, getMe);

export default router;
