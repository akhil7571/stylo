import crud from './crud.js';
import Category from '../models/Category.js';

export default crud(Category, { sort: { name: 1 } });
