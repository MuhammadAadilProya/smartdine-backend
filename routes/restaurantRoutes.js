import express from 'express';
import {
  getRestaurant,
  getRestaurantAdmin,
  updateRestaurant,
} from '../controllers/restaurantController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { restaurantRules } from '../validators/index.js';

const router = express.Router();

router.get('/', getRestaurant); // public — customer menu isse naam, tagline aur tables uthata hai
router.get('/admin', protect, getRestaurantAdmin); // admin — whatsappNumber bhi deta hai
router.put('/', protect, restaurantRules, validate, updateRestaurant);

export default router;
