import MenuItem from '../models/MenuItem.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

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
  'variants',
  'addons',
];

const NUTRITION = ['calories', 'protein', 'carbs', 'fat'];

// '' ya null → null (set nahi kiya), warna number. Bekaar value → null.
const toNumberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/**
 * Variants ko saaf kar ke rakhna. Frontend se jo bhi aaye, hum sirf
 * apni pehchani hui fields uthate hain — baaki phenk dete hain.
 * Bina label ya bina price wali rows chup-chaap gir jati hain.
 */
const cleanVariants = (raw) => {
  if (!Array.isArray(raw)) return [];

  const cleaned = raw
    .map((v) => ({
      label: String(v?.label ?? '').trim(),
      price: Number(v?.price),
      calories: toNumberOrNull(v?.calories),
      protein: toNumberOrNull(v?.protein),
      carbs: toNumberOrNull(v?.carbs),
      fat: toNumberOrNull(v?.fat),
      available: v?.available !== false,
      isDefault: Boolean(v?.isDefault),
      modelUrl: String(v?.modelUrl ?? '').trim(),
      scale: Number.isFinite(Number(v?.scale)) ? Number(v.scale) : 1,
    }))
    .filter((v) => v.label && Number.isFinite(v.price) && v.price >= 0)
    .slice(0, 10);

  // Theek ek default hona chahiye. Admin ne koi na chuna ya ek se
  // zyada chun liye — to pehla default, baaki nahi.
  const firstDefault = cleaned.findIndex((v) => v.isDefault);
  const defaultIndex = firstDefault === -1 ? 0 : firstDefault;
  cleaned.forEach((v, i) => {
    v.isDefault = i === defaultIndex;
  });

  return cleaned;
};

/**
 * Add-ons bhi usi tarah saaf hote hain. Price yahan 0 chal sakta hai —
 * "No pickles" jaisi free cheezein isi list mein rehti hain.
 * Bina label wali rows chup-chaap gir jati hain.
 */
const cleanAddons = (raw) => {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((a) => ({
      label: String(a?.label ?? '').trim(),
      price: Number.isFinite(Number(a?.price)) && Number(a.price) >= 0 ? Number(a.price) : 0,
      calories: toNumberOrNull(a?.calories),
      available: a?.available !== false,
    }))
    .filter((a) => a.label)
    .slice(0, 15);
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
      variants: cleanVariants(req.body.variants),
      addons: cleanAddons(req.body.addons),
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

      if (key === 'variants') {
        item.variants = cleanVariants(req.body.variants);
        continue;
      }

      if (key === 'addons') {
        item.addons = cleanAddons(req.body.addons);
        continue;
      }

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

// @desc   Upload a dish photo (admin only)
// @route  POST /api/menu/upload
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image received' });
    }

    const imageUrl = await uploadToCloudinary(req.file.buffer, 'smartdine/menu');
    res.json({ imageUrl });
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
