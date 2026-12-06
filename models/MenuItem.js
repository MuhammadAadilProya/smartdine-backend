import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },

    available: { type: Boolean, default: true },   // "Sold out" toggle
    isFeatured: { type: Boolean, default: false }, // "Tonight's special"

    // Nutrition — sab optional. null = admin ne set nahi kiya, UI kuch show nahi karegi.
    // 0 nahi rakha default mein, warna "0 kcal" dikhne lagta hai.
    calories: { type: Number, min: 0, default: null }, // kcal
    protein: { type: Number, min: 0, default: null },  // grams
    carbs: { type: Number, min: 0, default: null },    // grams
    fat: { type: Number, min: 0, default: null },      // grams
  },
  { timestamps: true }
);

export default mongoose.model('MenuItem', menuItemSchema);
