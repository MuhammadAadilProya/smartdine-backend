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

// Nutrition sab optional — khaali chhoda ja sakta hai.
// nullable + checkFalsy: '' aur null dono chalein, warna "invalid" aata hai.
const OPT = { nullable: true, checkFalsy: true };

const nutritionRules = [
  body('calories')
    .optional(OPT)
    .isInt({ min: 0, max: 5000 })
    .withMessage('Calories must be between 0 and 5000'),
  body('protein')
    .optional(OPT)
    .isInt({ min: 0, max: 500 })
    .withMessage('Protein must be between 0 and 500 g'),
  body('carbs')
    .optional(OPT)
    .isInt({ min: 0, max: 500 })
    .withMessage('Carbs must be between 0 and 500 g'),
  body('fat')
    .optional(OPT)
    .isInt({ min: 0, max: 500 })
    .withMessage('Fat must be between 0 and 500 g'),
];

// Variants ki jaanch. Controller halki si safai khud bhi karta hai,
// lekin saaf error message yahan se milta hai.
// 10 ki hadd hifazat ke liye hai — asli menu mein 3-4 se zyada nahi hoti.
const variantRules = [
  body('variants').optional().isArray({ max: 10 }).withMessage('At most 10 sizes per item'),
  body('variants.*.label')
    .trim()
    .notEmpty()
    .withMessage('Every size needs a name')
    .isLength({ max: 30 })
    .withMessage('Size name is too long'),
  body('variants.*.price').isFloat({ min: 0 }).withMessage('Every size needs a price'),
  body('variants.*.calories')
    .optional(OPT)
    .isInt({ min: 0, max: 5000 })
    .withMessage('Size calories must be between 0 and 5000'),
  body('variants.*.protein')
    .optional(OPT)
    .isInt({ min: 0, max: 500 })
    .withMessage('Size protein must be between 0 and 500 g'),
  body('variants.*.carbs')
    .optional(OPT)
    .isInt({ min: 0, max: 500 })
    .withMessage('Size carbs must be between 0 and 500 g'),
  body('variants.*.fat')
    .optional(OPT)
    .isInt({ min: 0, max: 500 })
    .withMessage('Size fat must be between 0 and 500 g'),
  body('variants.*.available').optional().isBoolean().withMessage('Invalid availability value'),
  body('variants.*.isDefault').optional().isBoolean().withMessage('Invalid default value'),
  body('variants.*.scale')
    .optional(OPT)
    .isFloat({ min: 0.1, max: 5 })
    .withMessage('Scale must be between 0.1 and 5'),
];

// Add-ons. Price 0 chal sakta hai — "No pickles" jaisi free cheezein.
const addonRules = [
  body('addons').optional().isArray({ max: 15 }).withMessage('At most 15 add-ons per item'),
  body('addons.*.label')
    .trim()
    .notEmpty()
    .withMessage('Every add-on needs a name')
    .isLength({ max: 40 })
    .withMessage('Add-on name is too long'),
  body('addons.*.price')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 100000 })
    .withMessage('Add-on price must be 0 or more'),
  body('addons.*.calories')
    .optional(OPT)
    .isInt({ min: 0, max: 5000 })
    .withMessage('Add-on calories must be between 0 and 5000'),
  body('addons.*.available').optional().isBoolean().withMessage('Invalid availability value'),
];

export const menuItemRules = [
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or more'),
  body('category').isMongoId().withMessage('Choose a valid category'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 600 })
    .withMessage('Description is too long'),
  body('isFeatured').optional().isBoolean().withMessage('Invalid featured value'),
  ...nutritionRules,
  ...variantRules,
  ...addonRules,
];

// Update ke liye sab optional — partial update hota hai
export const menuItemUpdateRules = [
  body('name').optional().trim().notEmpty().withMessage('Item name cannot be empty'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be 0 or more'),
  body('category').optional().isMongoId().withMessage('Choose a valid category'),
  body('available').optional().isBoolean().withMessage('Invalid availability value'),
  body('isFeatured').optional().isBoolean().withMessage('Invalid featured value'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 600 })
    .withMessage('Description is too long'),
  ...nutritionRules,
  ...variantRules,
  ...addonRules,
];

/* ── Order ────────────────────────────────────────────── */

export const orderRules = [
  body('tableNumber').isInt({ min: 1 }).withMessage('Table number is required'),
  body('items').isArray({ min: 1 }).withMessage('Add at least one item'),
  body('items.*.menuItem').isMongoId().withMessage('Invalid menu item'),
  body('items.*.quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be 1 or more'),
  // Khaali chal sakta hai — jin items ke variants nahi, unka label khaali hota hai.
  // Zaroori hai ya nahi, yeh controller database dekh kar tay karta hai.
  body('items.*.variantLabel')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 30 })
    .withMessage('Invalid size'),
  // Sirf naam aate hain — price server database se uthata hai
  body('items.*.addonLabels')
    .optional()
    .isArray({ max: 15 })
    .withMessage('Too many add-ons on one item'),
  body('items.*.addonLabels.*')
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage('Invalid add-on'),
];

export const orderStatusRules = [
  body('status')
    .isIn(['pending', 'preparing', 'served', 'completed'])
    .withMessage('Invalid order status'),
];

/* ── Restaurant settings ──────────────────────────────── */

export const restaurantRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Restaurant name cannot be empty')
    .isLength({ max: 60 })
    .withMessage('Restaurant name is too long'),
  body('tagline').optional().trim().isLength({ max: 140 }).withMessage('Tagline is too long'),
  body('totalTables')
    .optional()
    .isInt({ min: 1, max: 200 })
    .withMessage('Tables must be between 1 and 200'),
  body('address').optional().trim().isLength({ max: 200 }).withMessage('Address is too long'),
  body('phone').optional().trim().isLength({ max: 30 }).withMessage('Phone number is too long'),

  // Khaali chhodna allowed hai (alerts band). Likha ho to digits, +, space,
  // dash ya brackets. Format backend khud theek karta hai.
  body('whatsappNumber')
    .optional({ nullable: true })
    .trim()
    .custom((value) => {
      if (value === '') return true;
      if (!/^[+\d][\d\s\-()./]{6,19}$/.test(value)) {
        throw new Error('Enter a valid WhatsApp number');
      }
      return true;
    }),

  body('hoursDays').optional().trim().isLength({ max: 40 }).withMessage('Days line is too long'),
  body('hoursTime').optional().trim().isLength({ max: 40 }).withMessage('Hours line is too long'),
  body('isOpen').optional().isBoolean().withMessage('Invalid open/closed value'),
  body('logo').optional().trim(),
];

/* ── Shared ───────────────────────────────────────────── */

export const mongoIdParam = [param('id').isMongoId().withMessage('Invalid id')];
