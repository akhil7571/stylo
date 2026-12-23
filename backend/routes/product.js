import { Router } from 'express';
import crud from './crud.js';
import Product from '../models/Product.js';

const router = Router();

// GET /api/products
// ?gender=Men  ?category=<id>  ?brand=A,B  ?minPrice= ?maxPrice=  ?minDiscount=30
// ?search=text ?featured=1  ?sort=new|price_asc|price_desc|discount|rating
router.get('/', async (req, res) => {
  try {
    const { gender, category, brand, minPrice, maxPrice, minDiscount, search, featured, sort } = req.query;
    const q = {};
    if (gender) q.gender = { $in: [gender, 'Unisex'] };
    if (category) q.category = category;
    if (brand) q.brand = { $in: brand.split(',') };
    if (featured) q.featured = true;
    if (search) {
      const rx = { $regex: search.trim(), $options: 'i' };
      q.$or = [{ name: rx }, { brand: rx }];
    }
    if (minPrice || maxPrice) {
      q.price = {};
      if (minPrice) q.price.$gte = Number(minPrice);
      if (maxPrice) q.price.$lte = Number(maxPrice);
    }
    if (minDiscount) {
      q.$expr = {
        $and: [
          { $gt: ['$mrp', 0] },
          { $gte: [{ $multiply: [{ $divide: [{ $subtract: ['$mrp', '$price'] }, '$mrp'] }, 100] }, Number(minDiscount)] },
        ],
      };
    }

    const sorts = { new: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1 } };
    let products = await Product.find(q).populate('category').sort(sorts[sort] || { createdAt: -1 });
    if (sort === 'discount') products = products.sort((a, b) => b.discount - a.discount);
    res.json(products);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/products/brands  -> list for the filter sidebar
router.get('/brands', async (req, res) => {
  const brands = await Product.distinct('brand');
  res.json(brands.filter(Boolean).sort());
});

// get one / create / update / delete
router.use('/', crud(Product, { populate: 'category' }));

export default router;
