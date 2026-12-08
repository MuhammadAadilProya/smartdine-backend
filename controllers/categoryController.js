import Category from '../models/Category.js';
import MenuItem from '../models/MenuItem.js';

// @desc   Get all categories
// @route  GET /api/categories   (public — customer menu ko chahiye)
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Create category (admin only)
// @route  POST /api/categories
export const createCategory = async (req, res) => {
  try {
    const name = req.body.name.trim();

    const exists = await Category.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: 'That category already exists' });
    }

    const category = await Category.create({ name });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update category (admin only)
// @route  PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    category.name = req.body.name.trim();
    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete category (admin only)
// @route  DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Items ko bin-category chhodna theek nahi — menu page unhein
    // dikha hi nahi payega
    const count = await MenuItem.countDocuments({ category: category._id });
    if (count > 0) {
      return res.status(400).json({
        message: `${count} ${count === 1 ? 'dish uses' : 'dishes use'} this category. Move them first.`,
      });
    }

    await category.deleteOne();
    res.json({ message: 'Category removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
