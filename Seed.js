/**
 * Demo menu seeder.
 *
 *   node seed.js             → categories aur items add karta hai (jo pehle se hain unhe chhodta hai)
 *   node seed.js --fresh     → pehle saari categories aur items delete, phir naye daalta hai
 *   node seed.js --nutrition → jo items pehle se hain unki calories/macros update, baaki kuch na chhue
 *
 * Orders aur admin users ko yeh script kabhi haath nahi lagata.
 *
 * Nutrition values approximate hain — ek typical serving ka andaaza.
 * Asli restaurant mein yeh unki apni recipe se nikalti hain.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from './models/Category.js';
import MenuItem from './models/MenuItem.js';

dotenv.config();

const CATEGORIES = ['Burgers', 'Pizza', 'BBQ & Grill', 'Sides', 'Drinks', 'Desserts'];

const ITEMS = [
  // Burgers
  { name: 'Zinger Burger', category: 'Burgers', price: 650, description: 'Crispy fried chicken fillet, lettuce and mayo in a toasted bun.', calories: 590, protein: 27, carbs: 52, fat: 30 },
  { name: 'Double Smash Burger', category: 'Burgers', price: 1190, description: 'Two beef patties smashed on the griddle with smoked cheddar and house sauce.', calories: 880, protein: 48, carbs: 44, fat: 58 },
  { name: 'Chicken Cheese Burger', category: 'Burgers', price: 750, description: 'Grilled chicken patty with a slice of melted cheddar.', calories: 620, protein: 32, carbs: 48, fat: 33 },
  { name: 'Beef Patty Burger', category: 'Burgers', price: 850, description: 'Char-grilled beef patty, caramelised onion and pickles.', calories: 700, protein: 36, carbs: 46, fat: 42 },

  // Pizza — poori medium pizza ka hisaab
  { name: 'Chicken Tikka Pizza', category: 'Pizza', price: 1450, description: 'Medium pizza loaded with spiced tikka chicken, onion and capsicum.', calories: 1180, protein: 58, carbs: 128, fat: 46 },
  { name: 'Fajita Pizza', category: 'Pizza', price: 1550, description: 'Marinated fajita chicken, bell peppers and a mozzarella blend.', calories: 1240, protein: 60, carbs: 130, fat: 50 },
  { name: 'Cheese Lovers Pizza', category: 'Pizza', price: 1350, description: 'Four cheeses, oregano and a thin hand-stretched base.', calories: 1320, protein: 54, carbs: 124, fat: 64 },

  // BBQ & Grill
  { name: 'Chicken Malai Boti', category: 'BBQ & Grill', price: 890, description: 'Creamy marinated chicken cubes, grilled over coals. Six pieces.', calories: 480, protein: 42, carbs: 6, fat: 32 },
  { name: 'Beef Seekh Kebab', category: 'BBQ & Grill', price: 790, description: 'Minced beef kebabs with green chilli and fresh coriander.', calories: 520, protein: 34, carbs: 8, fat: 38 },
  { name: 'Grilled Chicken Platter', category: 'BBQ & Grill', price: 1290, description: 'Half grilled chicken with rice, salad and mint raita.', calories: 980, protein: 68, carbs: 86, fat: 38 },
  { name: 'Chicken Tikka', category: 'BBQ & Grill', price: 650, description: 'Classic bone-in tikka, charred and served with naan.', calories: 610, protein: 44, carbs: 48, fat: 24 },

  // Sides
  { name: 'Loaded Fries', category: 'Sides', price: 520, description: 'Fries under melted cheese, jalapeños and chilli sauce.', calories: 720, protein: 16, carbs: 68, fat: 42 },
  { name: 'Masala Fries', category: 'Sides', price: 350, description: 'Hand-cut fries tossed in our own chaat masala.', calories: 440, protein: 5, carbs: 54, fat: 22 },
  { name: 'Garlic Bread', category: 'Sides', price: 380, description: 'Baked with garlic butter and a dusting of parmesan.', calories: 390, protein: 9, carbs: 44, fat: 19 },
  { name: 'Coleslaw', category: 'Sides', price: 220, description: 'Cold, crunchy and creamy — good next to anything grilled.', calories: 180, protein: 2, carbs: 12, fat: 14 },

  // Drinks
  { name: 'Mint Margarita', category: 'Drinks', price: 320, description: 'Blended fresh mint, lemon and ice. No alcohol.', calories: 190, protein: 1, carbs: 44, fat: 1 },
  { name: 'Fresh Lime Soda', category: 'Drinks', price: 250, description: 'Sweet or salted, however you like it.', calories: 120, protein: 0, carbs: 30, fat: 0 },
  { name: 'Soft Drink', category: 'Drinks', price: 150, description: 'Chilled 345ml can.', calories: 140, protein: 0, carbs: 37, fat: 0 },
  { name: 'Mint Lassi', category: 'Drinks', price: 280, description: 'Thick yoghurt lassi with mint — cools the spice down.', calories: 230, protein: 8, carbs: 32, fat: 7 },

  // Desserts
  { name: 'Molten Lava Cake', category: 'Desserts', price: 450, description: 'Warm chocolate cake with a soft centre and vanilla ice cream.', calories: 560, protein: 7, carbs: 62, fat: 32 },
  { name: 'Kheer', category: 'Desserts', price: 300, description: 'Slow-cooked rice pudding with cardamom and pistachio.', calories: 340, protein: 8, carbs: 48, fat: 12 },
];

const fresh = process.argv.includes('--fresh');
const nutritionOnly = process.argv.includes('--nutrition');

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI missing — check your .env file.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected.');

  /* ── --nutrition: sirf calories/macros bharo, baaki chhodo ── */
  if (nutritionOnly) {
    let updated = 0;
    let notFound = 0;

    for (const item of ITEMS) {
      const result = await MenuItem.updateOne(
        { name: item.name },
        {
          $set: {
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
          },
        }
      );
      if (result.matchedCount === 0) notFound++;
      else updated++;
    }

    console.log(`\nNutrition updated on ${updated} items. ${notFound} naam match nahi hue.`);
    console.log('Jo items tumne khud banaye hain, unki calories admin panel se daalo.\n');

    await mongoose.disconnect();
    process.exit(0);
  }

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
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
    });
    added++;
  }

  console.log(`\nDone. ${added} items added, ${skipped} already there.`);
  if (skipped > 0) {
    console.log('Jo pehle se the unki calories bharne ke liye: node seed.js --nutrition');
  }
  console.log('Photos admin panel se add karo — har item pe pencil dabao.\n');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (error) => {
  console.error('Seeding failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
