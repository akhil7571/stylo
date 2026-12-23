import { Router } from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const populatedList = async (userId) => {
  const u = await User.findById(userId).populate({ path: 'wishlist', populate: 'category' });
  return u.wishlist.filter(Boolean);
};

router.get('/', async (req, res) => res.json(await populatedList(req.user._id)));

// Adds the product if it is not in the wishlist, removes it if it is.
router.post('/:productId', async (req, res) => {
  const user = await User.findById(req.user._id);
  const id = req.params.productId;
  const has = user.wishlist.some((p) => String(p) === id);
  if (has) user.wishlist.pull(id);
  else user.wishlist.push(id);
  await user.save();
  res.json(await populatedList(user._id));
});

export default router;
