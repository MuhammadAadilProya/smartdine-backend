import express from 'express';
import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../controllers/menuItemController.js';
import { protect } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { validate } from '../middlewares/validate.js';
import { menuItemRules, menuItemUpdateRules, mongoIdParam } from '../validators/index.js';

const router = express.Router();

router.get('/', getMenuItems); // public — QR scan karne wala customer yahi dekhega

// Image upload — Cloudinary pe jata hai, response mein uska URL milta hai
router.post('/upload', protect, upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  try {
    const result = await uploadToCloudinary(req.file.buffer);
    res.json({ imageUrl: result.secure_url });
  } catch {
    res.status(500).json({ message: 'Image upload failed' });
  }
});

router.post('/', protect, menuItemRules, validate, createMenuItem);
router.put('/:id', protect, mongoIdParam, menuItemUpdateRules, validate, updateMenuItem);
router.delete('/:id', protect, mongoIdParam, validate, deleteMenuItem);
export default router;
