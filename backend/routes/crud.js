import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';

// Builds list / get / create / update / delete routes for a model.
// Reading is public (website uses it); writing needs an admin token.
export default function crud(Model, { populate = '', sort = { createdAt: -1 }, filter } = {}) {
  const router = Router();

  router.get('/', async (req, res) => {
    try {
      const query = filter ? filter(req) : {};
      res.json(await Model.find(query).populate(populate).sort(sort));
    } catch (e) {
      res.status(500).json({ message: e.message });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const doc = await Model.findById(req.params.id).populate(populate);
      if (!doc) return res.status(404).json({ message: 'Not found' });
      res.json(doc);
    } catch (e) {
      res.status(400).json({ message: 'Invalid id' });
    }
  });

  router.post('/', protect, adminOnly, async (req, res) => {
    try {
      res.status(201).json(await Model.create(req.body));
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  });

  router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ message: 'Not found' });
      res.json(doc);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  });

  router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ message: 'Not found' });
      res.json({ message: 'Deleted' });
    } catch (e) {
      res.status(400).json({ message: 'Invalid id' });
    }
  });

  return router;
}
