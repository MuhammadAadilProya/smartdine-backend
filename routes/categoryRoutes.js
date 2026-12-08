import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { categoryRules, mongoIdParam } from '../validators/index.js';

const router = express.Router();

router.get('/', getCategories); // public — customer menu ko chahiye
router.post('/', protect, categoryRules, validate, createCategory);
router.put('/:id', protect, mongoIdParam, categoryRules, validate, updateCategory);
router.delete('/:id', protect, mongoIdParam, validate, deleteCategory);

export default router;
