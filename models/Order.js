import mongoose from 'mongoose';

// Order ke waqt ka snapshot — menu badal jaye to purana order waisa hi rehta hai
const orderAddonSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },

    // Naam order ke waqt copy ho jata hai. Baad mein menu badal jaye to
    // purane order ka record waisa hi rehta hai jaisa customer ne dekha.
    name: { type: String, required: true },

    // Kaunsa size. Khaali matlab item ke variants hi nahi the.
    // Iske baghair kitchen ko pata nahi chalta Regular banani hai ya Large.
    variantLabel: { type: String, default: '' },

    // Jo cheezein customer ne joriin ya hataayin. Kitchen ko yeh dikhani
    // lazmi hai, warna ghalat khana table pe chala jayega.
    addons: { type: [orderAddonSchema], default: [] },

    // Ek unit ki poori keemat — variant + saare add-ons mila kar.
    // Isi liye har jagah price × quantity seedha chal jata hai.
    price: { type: Number, required: true, min: 0 },

    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    tableNumber: { type: Number, required: true, min: 1 },
    items: { type: [orderItemSchema], required: true },
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'preparing', 'served', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
