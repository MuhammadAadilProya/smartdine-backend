import express from 'express';
import { loginAdmin, registerAdmin } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { registerRules, loginRules } from '../validators/index.js';

const router = express.Router();

router.post('/login', loginRules, validate, loginAdmin);

// Register ab admin-only hai — sirf logged-in admin naya admin bana sakta hai
router.post('/register', protect, registerRules, validate, registerAdmin);

export default router;