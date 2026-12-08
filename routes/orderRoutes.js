import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { orderRules, orderStatusRules, mongoIdParam } from '../validators/index.js';

const router = express.Router();

router.post('/', orderRules, validate, createOrder); // public — customer login ke bina order kare
router.get('/', protect, getOrders); // admin only
router.get('/:id', mongoIdParam, validate, getOrderById); // public — apna order track karne ke liye
router.put('/:id', protect, mongoIdParam, orderStatusRules, validate, updateOrderStatus);

export default router;
