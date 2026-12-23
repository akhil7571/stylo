import { Router } from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Slider from '../models/Slider.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, adminOnly, async (req, res) => {
  const [products, categories, sliders, users, orders, revenue, recent, lowStock] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    Slider.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Product.find().populate('category').sort({ createdAt: -1 }).limit(5),
    Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(5),
  ]);
  res.json({
    counts: { products, categories, sliders, users, orders, revenue: revenue[0]?.total || 0 },
    recent,
    lowStock,
  });
});

export default router;
