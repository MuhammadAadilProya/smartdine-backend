import Restaurant from '../models/Restaurant.js';

// Sirf yeh fields update ho sakti hain
const UPDATABLE = [
  'name',
  'tagline',
  'logo',
  'address',
  'phone',
  'whatsappNumber',
  'totalTables',
  'isOpen',
];

// Single-restaurant system hai — pehla document hi "the restaurant" hai.
// Agar abhi tak koi nahi bana to default bana do.
const getOrCreate = async () => {
  let restaurant = await Restaurant.findOne();
  if (!restaurant) restaurant = await Restaurant.create({});
  return restaurant;
};

// @desc   Get restaurant settings
// @route  GET /api/restaurant   (public — customer menu ko naam aur tables chahiye)
export const getRestaurant = async (req, res) => {
  try {
    const restaurant = await getOrCreate();

    // whatsappNumber jaan boojh kar bahar — yeh public route hai, koi bhi
    // QR scan karke hit kar sakta hai. Customer ko alert wala number
    // dekhne ki koi zaroorat nahi.
    const { whatsappNumber, ...pub } = restaurant.toObject();
    res.json(pub);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get settings including private fields
// @route  GET /api/restaurant/admin   (admin only — Settings page isse load hota hai)
export const getRestaurantAdmin = async (req, res) => {
  try {
    const restaurant = await getOrCreate();
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update restaurant settings
// @route  PUT /api/restaurant   (admin only)
export const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await getOrCreate();

    for (const key of UPDATABLE) {
      if (req.body[key] !== undefined) restaurant[key] = req.body[key];
    }

    const updated = await restaurant.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
