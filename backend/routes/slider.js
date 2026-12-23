import crud from './crud.js';
import Slider from '../models/Slider.js';

// ?all=1 returns inactive slides too (admin panel); website gets active only
export default crud(Slider, {
  sort: { order: 1 },
  filter: (req) => (req.query.all ? {} : { active: true }),
});
