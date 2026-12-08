import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, default: 'SmartDine' },
    tagline: {
      type: String,
      default: "Pick what you want, tell us your table, and we'll bring it over.",
    },
    logo: { type: String, default: '' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },

    // Naye order ka WhatsApp alert yahan jata hai.
    // Restaurant ka apna number — counter ya manager. Kisi waiter ka
    // personal number nahi.
    whatsappNumber: { type: String, default: '' },

    // Footer mein dikhte hain. Khaali chhod do to woh column hi nahi aata.
    hoursDays: { type: String, default: '' },  // "Mon–Sun"
    hoursTime: { type: String, default: '' },  // "12 PM – 11 PM"

    // Checkout pe table picker isi se banta hai
    totalTables: { type: Number, default: 10, min: 1, max: 200 },

    // Band ho to customer order place nahi kar sakta
    isOpen: { type: Boolean, default: true },

    qrCodeUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Restaurant', restaurantSchema);
