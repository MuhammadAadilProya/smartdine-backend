/**
 * Demo menu seeder.
 *
 *   node seed.js          → categories aur items add karta hai (jo pehle se hain unhe chhodta hai)
 *   node seed.js --fresh  → pehle saari categories aur items delete, phir naye daalta hai
 *
 * Orders aur admin users ko yeh script kabhi haath nahi lagata.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from './models/Category.js';
import MenuItem from './models/MenuItem.js';

dotenv.config();

const CATEGORIES = ['Burgers', 'Pizza', 'BBQ & Grill', 'Sides', 'Drinks', 'Desserts'];

const ITEMS = [
  // Burgers
  { name: 'Zinger Burger', category: 'Burgers', price: 650, description: 'Crispy fried chicken fillet, lettuce and mayo in a toasted bun.' },
  { name: 'Double Smash Burger', category: 'Burgers', price: 1190, description: 'Two beef patties smashed on the griddle with smoked cheddar and house sauce.' },
  { name: 'Chicken Cheese Burger', category: 'Burgers', price: 750, description: 'Grilled chicken patty with a slice of melted cheddar.' },
  { name: 'Beef Patty Burger', category: 'Burgers', price: 850, description: 'Char-grilled beef patty, caramelised onion and pickles.' },

  // Pizza
  { name: 'Chicken Tikka Pizza', category: 'Pizza', price: 1450, description: 'Medium pizza loaded with spiced tikka chicken, onion and capsicum.' },
  { name: 'Fajita Pizza', category: 'Pizza', price: 1550, description: 'Marinated fajita chicken, bell peppers and a mozzarella blend.' },
  { name: 'Cheese Lovers Pizza', category: 'Pizza', price: 1350, description: 'Four cheeses, oregano and a thin hand-stretched base.' },

  // BBQ & Grill
  { name: 'Chicken Malai Boti', category: 'BBQ & Grill', price: 890, description: 'Creamy marinated chicken cubes, grilled over coals. Six pieces.' },
  { name: 'Beef Seekh Kebab', category: 'BBQ & Grill', price: 790, description: 'Minced beef kebabs with green chilli and fresh coriander.' },
  { name: 'Grilled Chicken Platter', category: 'BBQ & Grill', price: 1290, description: 'Half grilled chicken with rice, salad and mint raita.' },
  { name: 'Chicken Tikka', category: 'BBQ & Grill', price: 650, description: 'Classic bone-in tikka, charred and served with naan.' },

  // Sides
  { name: 'Loaded Fries', category: 'Sides', price: 520, description: 'Fries under melted cheese, jalapeños and chilli sauce.' },
  { name: 'Masala Fries', category: 'Sides', price: 350, description: 'Hand-cut fries tossed in our own chaat masala.' },
  { name: 'Garlic Bread', category: 'Sides', price: 380, description: 'Baked with garlic butter and a dusting of parmesan.' },
  { name: 'Coleslaw', category: 'Sides', price: 220, description: 'Cold, crunchy and creamy — good next to anything grilled.' },

  // Drinks
  { name: 'Mint Margarita', category: 'Drinks', price: 320, description: 'Blended fresh mint, lemon and ice. No alcohol.' },
  { name: 'Fresh Lime Soda', category: 'Drinks', price: 250, description: 'Sweet or salted, however you like it.' },
  { name: 'Soft Drink', category: 'Drinks', price: 150, description: 'Chilled 345ml can.' },
  { name: 'Mint Lassi', category: 'Drinks', price: 280, description: 'Thick yoghurt lassi with mint — cools the spice down.' },

  // Desserts
  { name: 'Molten Lava Cake', category: 'Desserts', price: 450, description: 'Warm chocolate cake with a soft centre and vanilla ice cream.' },
  { name: 'Kheer', category: 'Desserts', price: 300, description: 'Slow-cooked rice pudding with cardamom and pistachio.' },
];

const fresh = process.argv.includes('--fresh');

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI missing — check your .env file.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected.');

  if (fresh) {
    const items = await MenuItem.deleteMany({});
    const cats = await Category.deleteMany({});
    console.log(`Cleared ${items.deletedCount} items and ${cats.deletedCount} categories.`);
  }

  // Categories
  const categoryIds = {};
  for (const name of CATEGORIES) {
    let cat = await Category.findOne({ name });
    if (!cat) {
      cat = await Category.create({ name });
      console.log(`+ category: ${name}`);
    }
    categoryIds[name] = cat._id;
  }

  // Items
  let added = 0;
  let skipped = 0;

  for (const item of ITEMS) {
    const exists = await MenuItem.findOne({ name: item.name });
    if (exists) {
      skipped++;
      continue;
    }

    await MenuItem.create({
      name: item.name,
      description: item.description,
      price: item.price,
      category: categoryIds[item.category],
      image: '', // admin panel se upload karna — Cloudinary pe chali jayegi
      available: true,
    });
    added++;
  }

  console.log(`\nDone. ${added} items added, ${skipped} already there.`);
  console.log('Photos admin panel se add karo — har item pe pencil dabao.\n');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (error) => {
  console.error('Seeding failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});