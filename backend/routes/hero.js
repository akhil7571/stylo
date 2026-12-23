import { Router } from 'express';
import Hero from '../models/Hero.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

// The hero section is a single document.
router.get('/', async (req, res) => {
  const hero = (await Hero.findOne()) || (await Hero.create({}));
  res.json(hero);
});

router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const hero = (await Hero.findOne()) || new Hero();
    Object.assign(hero, req.body);
    await hero.save();
    res.json(hero);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

export default router;
