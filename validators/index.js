import { body, param } from 'express-validator';

/* ── Auth ─────────────────────────────────────────────── */

export const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

/* ── Category ─────────────────────────────────────────── */

export const categoryRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ max: 50 })
    .withMessage('Category name is too long'),
];

/* ── Menu item ────────────────────────────────────────── */

export const menuItemRules = [
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or more'),
  body('category').isMongoId().withMessage('Choose a valid category'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description is too long'),
];

// Update ke liye sab optional — kyunke partial update hota hai
// (jaise sirf `available` toggle karna)
export const menuItemUpdateRules = [
  body('name').optional().trim().notEmpty().withMessage('Item name cannot be empty'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be 0 or more'),
  body('category').optional().isMongoId().withMessage('Choose a valid category'),
  body('available').optional().isBoolean().withMessage('Invalid availability value'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description is too long'),
];

/* ── Order ────────────────────────────────────────────── */

// Note: name aur price yahan check nahi ho rahe, kyunke backend
// ab woh database se khud uthata hai (client ki bheji price pe bharosa nahi)
export const orderRules = [
  body('tableNumber').isInt({ min: 1 }).withMessage('Table number is required'),
  body('items').isArray({ min: 1 }).withMessage('Add at least one item'),
  body('items.*.menuItem').isMongoId().withMessage('Invalid menu item'),
  body('items.*.quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be 1 or more'),
];

export const orderStatusRules = [
  body('status')
    .isIn(['pending', 'preparing', 'served', 'completed'])
    .withMessage('Invalid order status'),
];

/* ── Shared ───────────────────────────────────────────── */

export const mongoIdParam = [param('id').isMongoId().withMessage('Invalid id')];