import { Router } from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const populatedBag = async (userId) => {
  const u = await User.findById(userId).populate({ path: 'bag.product', populate: 'category' });
  return u.bag.filter((i) => i.product);
};

router.get('/', async (req, res) => res.json(await populatedBag(req.user._id)));

router.post('/', async (req, res) => {
  try {
    const { productId, size = '', qty = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.sizes.length && !size) return res.status(400).json({ message: 'Please select a size' });
    if (product.stock < 1) return res.status(400).json({ message: 'This product is out of stock' });

    const user = await User.findById(req.user._id);
    const existing = user.bag.find((i) => String(i.product) === String(productId) && i.size === size);
    if (existing) existing.qty = Math.min(existing.qty + qty, 10);
    else user.bag.push({ product: productId, size, qty });
    await user.save();
    res.json(await populatedBag(user._id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.put('/:itemId', async (req, res) => {
  const user = await User.findById(req.user._id);
  const item = user.bag.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not in bag' });
  item.qty = Math.max(1, Math.min(Number(req.body.qty) || 1, 10));
  await user.save();
  res.json(await populatedBag(user._id));
});

router.delete('/:itemId', async (req, res) => {
  const user = await User.findById(req.user._id);
  user.bag.pull({ _id: req.params.itemId });
  await user.save();
  res.json(await populatedBag(user._id));
});

export default router;
