import Restaurant from '../models/Restaurant.js';

// Sirf yeh fields update ho sakti hain
const UPDATABLE = ['name', 'tagline', 'logo', 'address', 'phone', 'totalTables', 'isOpen'];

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


