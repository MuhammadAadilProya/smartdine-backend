import express from 'express';
import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  uploadImage,
} from '../controllers/menuItemController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import upload from '../middlewares/uploadMiddleware.js';
import { menuItemRules, menuItemUpdateRules, mongoIdParam } from '../validators/index.js';

const router = express.Router();

router.get('/', getMenuItems); // public — customer menu

// Upload `/:id` se pehle rakhna zaroori hai, warna Express "upload" ko
// ek id samajh leta hai
router.post('/upload', protect, upload.single('image'), uploadImage);

router.post('/', protect, menuItemRules, validate, createMenuItem);
router.put('/:id', protect, mongoIdParam, menuItemUpdateRules, validate, updateMenuItem);
router.delete('/:id', protect, mongoIdParam, validate, deleteMenuItem);

export default router;
