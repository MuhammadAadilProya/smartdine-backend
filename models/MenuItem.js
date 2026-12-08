import mongoose from 'mongoose';

/**
 * Ek variant = ek size ya shakal. "Regular", "Large", "Single", "Double" —
 * naam admin khud likhta hai, hum S/M/L pe majboor nahi karte.
 *
 * Variants optional hain. Jin items ke paas khaali list hai woh bilkul
 * pehle jaisе chalte hain — item ka apna price aur calories use hoti hain.
 */
const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 30 },
    price: { type: Number, required: true, min: 0 },

    // Har size ki calories alag hoti hain. Agar yeh na hota to Large pe
    // Regular ki calories dikhti — aur poora nutrition feature jhoota ho jata.
    calories: { type: Number, min: 0, default: null },
    protein: { type: Number, min: 0, default: null },
    carbs: { type: Number, min: 0, default: null },
    fat: { type: Number, min: 0, default: null },

    // Large khatam ho sakti hai jabke Regular mojood ho
    available: { type: Boolean, default: true },

    // Jo pehle se chuna hua aaye, aur card pe jiska price dikhe
    isDefault: { type: Boolean, default: false },

    // Phase 2 — 3D aur AR. Abhi khaali rahenge.
    // modelUrl khaali ho to item ka base model utha kar scale laga denge;
    // model sirf wahan banana padega jahan shakal sach mein badalti hai
    // (double patty), scale wahan kaafi hai jahan sirf size barhti hai (pizza).
    modelUrl: { type: String, default: '' },
    scale: { type: Number, default: 1, min: 0.1, max: 5 },
  },
  { _id: false }
);

/**
 * Add-on = woh cheez jo customer item ke saath jorta ya hatata hai.
 * "Extra cheese +Rs 60", "No pickles" (free).
 *
 * Yeh item pe lagte hain, variant pe nahi — extra cheese ki keemat
 * Single aur Triple dono pe wahi hai, do jagah likhna bekaar hai.
 *
 * Free wale (price 0) usi list mein rehte hain. Do alag list rakhne se
 * admin ko do jagah bharni padti aur customer ko do jagah dekhni.
 */
const addonSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },

    // 0 = free. "No pickles" jaisi cheezein yahan 0 pe baithti hain.
    price: { type: Number, required: true, min: 0, default: 0 },

    // Add-on ki calories bhi total mein jurti hain — warna teen cheese
    // slice daal kar customer ko purana number dikhana jhooth ho jata.
    calories: { type: Number, min: 0, default: null },

    available: { type: Boolean, default: true },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    // Har line pe ek point. UI inhein bullets bana kar dikhati hai.
    // Tadaad mat likhna ("Two beef patties") — woh variant ke naam mein hai.
    description: { type: String, default: '' },

    // Base price — jab variants na hon. Variants hon to unka price chalta hai.
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },

    available: { type: Boolean, default: true },   // poora item sold out
    isFeatured: { type: Boolean, default: false }, // tonight's special

    // Base nutrition — variants na hon to yehi dikhti hai
    calories: { type: Number, min: 0, default: null },
    protein: { type: Number, min: 0, default: null },
    carbs: { type: Number, min: 0, default: null },
    fat: { type: Number, min: 0, default: null },

    variants: { type: [variantSchema], default: [] },
    addons: { type: [addonSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('MenuItem', menuItemSchema);
