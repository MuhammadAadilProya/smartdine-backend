import MenuItem from '../models/MenuItem.js';

// Sirf yeh fields update ho sakti hain — baaki kuch bhi bheja jaye, ignore
const UPDATABLE = [
  'name',
  'description',
  'price',
  'image',
  'category',
  'available',
  'isFeatured',
  'calories',
  'protein',
  'carbs',
  'fat',
];

// Yeh fields number hain — khaali aaye to null (set nahi kiya), warna Number
const NUTRITION = ['calories', 'protein', 'carbs', 'fat'];

// '' ya null → null, warna number. Bekaar value (abc) → null.
const toNumberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

// @desc   Get all menu items (with category populated)
// @route  GET /api/menu
export const getMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find().populate('category', 'name');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Create menu item (admin only)
// @route  POST /api/menu
export const createMenuItem = async (req, res) => {
  try {
    const { name, description, price, image, category, isFeatured } = req.body;

    const item = await MenuItem.create({
      name,
      description,
      price,
      image,
      category,
      isFeatured: Boolean(isFeatured),
      calories: toNumberOrNull(req.body.calories),
      protein: toNumberOrNull(req.body.protein),
      carbs: toNumberOrNull(req.body.carbs),
      fat: toNumberOrNull(req.body.fat),
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update menu item (admin only)
// @route  PUT /api/menu/:id
export const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    for (const key of UPDATABLE) {
      if (req.body[key] === undefined) continue;

      if (NUTRITION.includes(key)) {
        item[key] = toNumberOrNull(req.body[key]);
        continue;
      }

      item[key] = req.body[key];
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete menu item (admin only)
// @route  DELETE /api/menu/:id
export const deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    await item.deleteOne();
    res.json({ message: 'Menu item removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
