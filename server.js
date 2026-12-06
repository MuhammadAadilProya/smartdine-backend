import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import menuItemRoutes from './routes/menuItemRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import qrRoutes from './routes/qrRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import restaurantRoutes from './routes/restaurantRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
connectDB();

const app = express();

app.use(
  cors({
    origin: ['http://localhost:5173', process.env.CLIENT_URL],
  })
);
app.use(express.json());

// Purane menu items ki images abhi bhi yahan se aati hain.
// Nayi images Cloudinary pe jaati hain — jab sab dobara upload ho jayen,
// yeh line aur `uploads/` folder dono hata sakte ho.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send('SmartDine API running...');
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/menu', menuItemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/restaurant', restaurantRoutes);

const PORT = process.env.PORT || 5000;

// Host explicitly dena behtar hai — Render ka port scan isi pe depend karta hai
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));
