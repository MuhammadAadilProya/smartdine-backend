/**
 * Demo menu seeder — 21 items, sizes, add-ons, bullets aur calories ke saath.
 *
 *   node seed.js           → jo nahi hain woh add karta hai, jo hain unhein chhodta hai
 *   node seed.js --fresh   → pehle saari categories aur items delete, phir naye
 *   node seed.js --update  → maujooda items pe description, calories, sizes aur
 *                            add-ons dobara likhta hai; naam, price aur photo nahi chhuta
 *
 * Orders aur admin users ko yeh script kabhi haath nahi lagata.
 *
 * Nutrition values approximate hain — ek typical serving ka andaza.
 * Pizza ki calories poori pizza ki hain, ek slice ki nahi.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from './models/Category.js';
import MenuItem from './models/MenuItem.js';

dotenv.config();

const CATEGORIES = ['Burgers', 'Pizza', 'BBQ & Grill', 'Sides', 'Drinks', 'Desserts'];

// Add-ons jo kai items pe ek jaise hain
const BURGER_ADDONS = [
  { label: 'Extra cheese slice', price: 60, calories: 90 },
  { label: 'Extra patty', price: 320, calories: 280 },
  { label: 'Jalapeños', price: 40, calories: 10 },
  { label: 'Crispy onions', price: 50, calories: 70 },
  { label: 'No pickles', price: 0, calories: null },
  { label: 'No sauce', price: 0, calories: null },
];

const PIZZA_ADDONS = [
  { label: 'Extra cheese', price: 120, calories: 180 },
  { label: 'Extra chicken', price: 180, calories: 140 },
  { label: 'Black olives', price: 60, calories: 40 },
  { label: 'No onion', price: 0, calories: null },
];

const GRILL_ADDONS = [
  { label: 'Extra naan', price: 60, calories: 180 },
  { label: 'Extra raita', price: 50, calories: 60 },
  { label: 'Extra chutney', price: 0, calories: 15 },
];

const ITEMS = [
  /* ── Burgers ───────────────────────────────────────── */
  {
    name: 'Zinger Burger',
    category: 'Burgers',
    price: 650,
    description: 'Crispy fried chicken fillet\nFresh lettuce and creamy mayo\nSoft toasted bun',
    calories: 590, protein: 27, carbs: 52, fat: 30,
    variants: [
      { label: 'Regular', price: 650, calories: 590, protein: 27, carbs: 52, fat: 30, isDefault: true },
      { label: 'Large', price: 850, calories: 780, protein: 35, carbs: 66, fat: 40 },
    ],
    addons: BURGER_ADDONS,
  },
  {
    name: 'Smash Burger',
    category: 'Burgers',
    price: 790,
    description: 'Beef patties, smashed on the griddle\nSmoked cheddar\nHouse sauce and pickles',
    calories: 880, protein: 48, carbs: 44, fat: 58,
    variants: [
      { label: 'Single', price: 790, calories: 540, protein: 26, carbs: 42, fat: 31 },
      { label: 'Double', price: 1190, calories: 880, protein: 48, carbs: 44, fat: 58, isDefault: true },
      { label: 'Triple', price: 1490, calories: 1220, protein: 70, carbs: 46, fat: 85 },
    ],
    addons: BURGER_ADDONS,
  },
  {
    name: 'Chicken Cheese Burger',
    category: 'Burgers',
    price: 750,
    description: 'Grilled chicken patty\nMelted cheddar slice\nLettuce and mayo',
    calories: 620, protein: 32, carbs: 48, fat: 33,
    variants: [
      { label: 'Regular', price: 750, calories: 620, protein: 32, carbs: 48, fat: 33, isDefault: true },
      { label: 'Large', price: 950, calories: 810, protein: 42, carbs: 60, fat: 44 },
    ],
    addons: BURGER_ADDONS,
  },
  {
    name: 'Beef Patty Burger',
    category: 'Burgers',
    price: 850,
    description: 'Char-grilled beef patty\nCaramelised onion\nPickles and mustard',
    calories: 700, protein: 36, carbs: 46, fat: 42,
    variants: [
      { label: 'Single', price: 850, calories: 700, protein: 36, carbs: 46, fat: 42, isDefault: true },
      { label: 'Double', price: 1250, calories: 1080, protein: 58, carbs: 48, fat: 68 },
    ],
    addons: BURGER_ADDONS,
  },

  /* ── Pizza ─────────────────────────────────────────── */
  {
    name: 'Chicken Tikka Pizza',
    category: 'Pizza',
    price: 950,
    description: 'Spiced tikka chicken\nOnion and capsicum\nMozzarella on a hand-stretched base',
    calories: 1180, protein: 58, carbs: 128, fat: 46,
    variants: [
      { label: 'Small', price: 950, calories: 720, protein: 35, carbs: 78, fat: 28, scale: 0.78 },
      { label: 'Medium', price: 1450, calories: 1180, protein: 58, carbs: 128, fat: 46, isDefault: true },
      { label: 'Large', price: 1950, calories: 1720, protein: 84, carbs: 186, fat: 67, scale: 1.3 },
    ],
    addons: PIZZA_ADDONS,
  },
  {
    name: 'Fajita Pizza',
    category: 'Pizza',
    price: 1050,
    description: 'Marinated fajita chicken\nRed and green bell peppers\nMozzarella blend',
    calories: 1240, protein: 60, carbs: 130, fat: 50,
    variants: [
      { label: 'Small', price: 1050, calories: 760, protein: 37, carbs: 80, fat: 31, scale: 0.78 },
      { label: 'Medium', price: 1550, calories: 1240, protein: 60, carbs: 130, fat: 50, isDefault: true },
      { label: 'Large', price: 2050, calories: 1810, protein: 88, carbs: 190, fat: 73, scale: 1.3 },
    ],
    addons: PIZZA_ADDONS,
  },
  {
    name: 'Cheese Lovers Pizza',
    category: 'Pizza',
    price: 900,
    description: 'Four cheeses, generously layered\nOregano and olive oil\nThin hand-stretched base',
    calories: 1320, protein: 54, carbs: 124, fat: 64,
    variants: [
      { label: 'Small', price: 900, calories: 810, protein: 33, carbs: 76, fat: 39, scale: 0.78 },
      { label: 'Medium', price: 1350, calories: 1320, protein: 54, carbs: 124, fat: 64, isDefault: true },
      { label: 'Large', price: 1800, calories: 1930, protein: 79, carbs: 181, fat: 94, scale: 1.3 },
    ],
    addons: PIZZA_ADDONS,
  },

  /* ── BBQ & Grill ───────────────────────────────────── */
  {
    name: 'Chicken Malai Boti',
    category: 'BBQ & Grill',
    price: 890,
    description: 'Creamy marinated chicken cubes\nGrilled over open coals\nServed with mint chutney',
    calories: 480, protein: 42, carbs: 6, fat: 32,
    variants: [
      { label: '6 pieces', price: 890, calories: 480, protein: 42, carbs: 6, fat: 32, isDefault: true },
      { label: '12 pieces', price: 1650, calories: 960, protein: 84, carbs: 12, fat: 64 },
    ],
    addons: GRILL_ADDONS,
  },
  {
    name: 'Beef Seekh Kebab',
    category: 'BBQ & Grill',
    price: 790,
    description: 'Minced beef, hand-rolled\nGreen chilli and fresh coriander\nServed with naan and raita',
    calories: 520, protein: 34, carbs: 8, fat: 38,
    variants: [
      { label: '4 pieces', price: 790, calories: 520, protein: 34, carbs: 8, fat: 38, isDefault: true },
      { label: '8 pieces', price: 1450, calories: 1040, protein: 68, carbs: 16, fat: 76 },
    ],
    addons: GRILL_ADDONS,
  },
  {
    name: 'Grilled Chicken Platter',
    category: 'BBQ & Grill',
    price: 1290,
    description: 'Grilled chicken over coals\nSeasoned rice and fresh salad\nMint raita on the side',
    calories: 980, protein: 68, carbs: 86, fat: 38,
    variants: [
      { label: 'Half', price: 1290, calories: 980, protein: 68, carbs: 86, fat: 38, isDefault: true },
      { label: 'Full', price: 2290, calories: 1740, protein: 126, carbs: 112, fat: 70 },
    ],
    addons: GRILL_ADDONS,
  },
  {
    name: 'Chicken Tikka',
    category: 'BBQ & Grill',
    price: 650,
    description: 'Bone-in, charred over coals\nClassic tandoori marinade\nServed with naan',
    calories: 610, protein: 44, carbs: 48, fat: 24,
    variants: [],
    addons: GRILL_ADDONS,
  },

  /* ── Sides ─────────────────────────────────────────── */
  {
    name: 'Loaded Fries',
    category: 'Sides',
    price: 520,
    description: 'Hand-cut fries\nMelted cheese and jalapeños\nChilli sauce on top',
    calories: 720, protein: 16, carbs: 68, fat: 42,
    variants: [
      { label: 'Regular', price: 520, calories: 720, protein: 16, carbs: 68, fat: 42, isDefault: true },
      { label: 'Large', price: 780, calories: 1080, protein: 24, carbs: 102, fat: 63, scale: 1.3 },
    ],
    addons: [
      { label: 'Extra cheese sauce', price: 70, calories: 110 },
      { label: 'No jalapeños', price: 0, calories: null },
    ],
  },
  {
    name: 'Masala Fries',
    category: 'Sides',
    price: 350,
    description: 'Hand-cut and double fried\nTossed in our own chaat masala\nServed hot and crisp',
    calories: 440, protein: 5, carbs: 54, fat: 22,
    variants: [
      { label: 'Regular', price: 350, calories: 440, protein: 5, carbs: 54, fat: 22, isDefault: true },
      { label: 'Large', price: 520, calories: 660, protein: 8, carbs: 81, fat: 33, scale: 1.3 },
    ],
    addons: [
      { label: 'Extra masala', price: 0, calories: null },
      { label: 'Cheese dip', price: 80, calories: 120 },
    ],
  },
  {
    name: 'Garlic Bread',
    category: 'Sides',
    price: 380,
    description: 'Baked fresh to order\nGarlic butter through every slice\nDusted with parmesan',
    calories: 390, protein: 9, carbs: 44, fat: 19,
    variants: [],
    addons: [{ label: 'Cheese dip', price: 80, calories: 120 }],
  },
  {
    name: 'Coleslaw',
    category: 'Sides',
    price: 220,
    description: 'Crunchy cabbage and carrot\nCreamy dressing\nServed chilled',
    calories: 180, protein: 2, carbs: 12, fat: 14,
    variants: [],
    addons: [],
  },

  /* ── Drinks ────────────────────────────────────────── */
  {
    name: 'Mint Margarita',
    category: 'Drinks',
    price: 320,
    description: 'Fresh mint blended with lemon\nSweet, tangy and ice cold\nNo alcohol',
    calories: 190, protein: 1, carbs: 44, fat: 1,
    variants: [
      { label: 'Regular', price: 320, calories: 190, protein: 1, carbs: 44, fat: 1, isDefault: true },
      { label: 'Large', price: 450, calories: 285, protein: 2, carbs: 66, fat: 2, scale: 1.3 },
    ],
    addons: [
      { label: 'Less sugar', price: 0, calories: null },
      { label: 'Extra mint', price: 0, calories: 5 },
    ],
  },
  {
    name: 'Fresh Lime Soda',
    category: 'Drinks',
    price: 250,
    description: 'Freshly squeezed lime\nSweet or salted, your choice\nChilled soda water',
    calories: 120, protein: 0, carbs: 30, fat: 0,
    variants: [
      { label: 'Regular', price: 250, calories: 120, protein: 0, carbs: 30, fat: 0, isDefault: true },
      { label: 'Large', price: 350, calories: 180, protein: 0, carbs: 45, fat: 0, scale: 1.3 },
    ],
    addons: [
      { label: 'Salted', price: 0, calories: null },
      { label: 'No ice', price: 0, calories: null },
    ],
  },
  {
    name: 'Soft Drink',
    category: 'Drinks',
    price: 150,
    description: 'Coke, Sprite or Fanta\nServed chilled\nIce on request',
    calories: 140, protein: 0, carbs: 37, fat: 0,
    variants: [
      { label: 'Can (345ml)', price: 150, calories: 140, protein: 0, carbs: 37, fat: 0, isDefault: true },
      { label: 'Bottle (500ml)', price: 220, calories: 200, protein: 0, carbs: 53, fat: 0 },
      { label: 'Bottle (1.5L)', price: 350, calories: 600, protein: 0, carbs: 159, fat: 0 },
    ],
    addons: [{ label: 'No ice', price: 0, calories: null }],
  },
  {
    name: 'Mint Lassi',
    category: 'Drinks',
    price: 280,
    description: 'Thick yoghurt lassi\nFresh mint blended in\nCools the spice down',
    calories: 230, protein: 8, carbs: 32, fat: 7,
    variants: [
      { label: 'Regular', price: 280, calories: 230, protein: 8, carbs: 32, fat: 7, isDefault: true },
      { label: 'Large', price: 400, calories: 345, protein: 12, carbs: 48, fat: 11, scale: 1.3 },
    ],
    addons: [{ label: 'Less sugar', price: 0, calories: null }],
  },

  /* ── Desserts ──────────────────────────────────────── */
  {
    name: 'Molten Lava Cake',
    category: 'Desserts',
    price: 450,
    description: 'Warm chocolate cake\nSoft molten centre\nVanilla ice cream on the side',
    calories: 560, protein: 7, carbs: 62, fat: 32,
    variants: [],
    addons: [{ label: 'Extra scoop of ice cream', price: 120, calories: 150 }],
  },
  {
    name: 'Kheer',
    category: 'Desserts',
    price: 300,
    description: 'Slow-cooked rice pudding\nCardamom and pistachio\nServed chilled',
    calories: 340, protein: 8, carbs: 48, fat: 12,
    variants: [],
    addons: [],
  },
];

const fresh = process.argv.includes('--fresh');
const updateOnly = process.argv.includes('--update');

// Variant ki missing fields ko schema ke defaults pe chhod dete hain
const toVariants = (list = []) =>
  list.map((v) => ({
    label: v.label,
    price: v.price,
    calories: v.calories ?? null,
    protein: v.protein ?? null,
    carbs: v.carbs ?? null,
    fat: v.fat ?? null,
    available: v.available !== false,
    isDefault: Boolean(v.isDefault),
    modelUrl: v.modelUrl ?? '', // Phase 2
    scale: v.scale ?? 1,
  }));

const toAddons = (list = []) =>
  list.map((a) => ({
    label: a.label,
    price: a.price ?? 0,
    calories: a.calories ?? null,
    available: a.available !== false,
  }));

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI missing — .env file check karo.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected.');

  /* ── --update: content refresh karo, naam/price/photo chhodo ── */
  if (updateOnly) {
    let updated = 0;
    let notFound = 0;

    for (const item of ITEMS) {
      const result = await MenuItem.updateOne(
        { name: item.name },
        {
          $set: {
            description: item.description,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            variants: toVariants(item.variants),
            addons: toAddons(item.addons),
          },
        }
      );
      if (result.matchedCount === 0) notFound++;
      else updated++;
    }

    console.log(`\n${updated} items updated. ${notFound} naam match nahi hue.`);
    console.log('Naam, price aur photos waise hi hain.\n');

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
      variants: toVariants(item.variants),
      addons: toAddons(item.addons),
    });
    added++;
  }

  console.log(`\nDone. ${added} items added, ${skipped} already there.`);
  if (skipped > 0) {
    console.log('Jo pehle se the unka content refresh karne ke liye: node seed.js --update');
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
