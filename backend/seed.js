import 'dotenv/config';
import connectDB from './config/db.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Slider from './models/Slider.js';
import Hero from './models/Hero.js';
import Order from './models/Order.js';
import User from './models/User.js';

const img = (seed, w = 600, h = 800) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

await connectDB();
await Promise.all([Category.deleteMany(), Product.deleteMany(), Slider.deleteMany(), Hero.deleteMany(), Order.deleteMany()]);

if (!(await User.findOne({ email: 'admin@shop.com' }))) {
  await User.create({ name: 'Admin', email: 'admin@shop.com', password: 'admin123', role: 'admin' });
}

const names = ['T-Shirts', 'Shirts', 'Jeans', 'Dresses', 'Kurtas', 'Sneakers', 'Watches', 'Kids Wear'];
const cats = await Category.insertMany(names.map((name) => ({ name, image: img(name.replace(/\W/g, ''), 400, 400) })));
const c = Object.fromEntries(cats.map((x) => [x.name, x._id]));

const clothes = ['XS', 'S', 'M', 'L', 'XL'];
const shoes = ['6', '7', '8', '9', '10'];
const kids = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];

// name, brand, category, gender, price, mrp, sizes, rating, ratingCount, stock, featured
const rows = [
  ['Graphic Print Round Neck T-Shirt', 'Urban Loom', 'T-Shirts', 'Men', 449, 999, clothes, 4.2, 3200, 40, true],
  ['Solid Pure Cotton T-Shirt', 'Kalki', 'T-Shirts', 'Women', 399, 799, clothes, 4.0, 1800, 55, false],
  ['Slim Fit Casual Shirt', 'Nova & Co', 'Shirts', 'Men', 799, 1999, clothes, 4.1, 2400, 30, true],
  ['Checked Regular Fit Shirt', 'Urban Loom', 'Shirts', 'Men', 649, 1299, clothes, 3.9, 950, 25, false],
  ['Mid-Rise Skinny Fit Jeans', 'Denimra', 'Jeans', 'Women', 1099, 2499, ['28', '30', '32', '34'], 4.3, 5100, 35, true],
  ['Regular Fit Stretch Jeans', 'Denimra', 'Jeans', 'Men', 1199, 2799, ['30', '32', '34', '36'], 4.2, 4300, 28, false],
  ['Floral Print Wrap Dress', 'Kalki', 'Dresses', 'Women', 1299, 3199, clothes, 4.4, 2700, 20, true],
  ['Solid A-Line Midi Dress', 'Nova & Co', 'Dresses', 'Women', 999, 2299, clothes, 4.1, 1500, 18, false],
  ['Embroidered Straight Kurta', 'Aanya', 'Kurtas', 'Women', 749, 1799, clothes, 4.3, 3900, 45, true],
  ['Cotton Kurta with Pyjama', 'Aanya', 'Kurtas', 'Men', 999, 2499, clothes, 4.0, 1100, 22, false],
  ['Canvas Lace-Up Sneakers', 'Stride', 'Sneakers', 'Men', 1299, 2999, shoes, 4.2, 6200, 50, true],
  ['Chunky Platform Sneakers', 'Stride', 'Sneakers', 'Women', 1499, 3499, shoes, 4.5, 2100, 3, true],
  ['Analogue Watch with Leather Strap', 'Timewell', 'Watches', 'Men', 1799, 4999, [], 4.1, 800, 15, false],
  ['Rose Gold Dial Watch', 'Timewell', 'Watches', 'Women', 1599, 3999, [], 4.4, 1300, 12, true],
  ['Boys Printed Cotton T-Shirt', 'Little Pixel', 'Kids Wear', 'Kids', 349, 699, kids, 4.2, 700, 60, false],
  ['Girls Frilled Party Dress', 'Little Pixel', 'Kids Wear', 'Kids', 899, 1999, kids, 4.3, 560, 24, true],
];

await Product.insertMany(
  rows.map(([name, brand, cat, gender, price, mrp, sizes, rating, ratingCount, stock, featured], i) => ({
    name, brand, gender, price, mrp, sizes, rating, ratingCount, stock, featured,
    category: c[cat],
    image: img(`fashion${i + 1}`),
    description: `${brand} ${name}. Soft, durable fabric with a comfortable everyday fit. Machine wash cold.`,
  }))
);

await Slider.insertMany([
  { title: 'End of Season Sale: 40-80% off', image: img('banner1', 1600, 500), link: '/shop?minDiscount=40', order: 1 },
  { title: 'New in Women: dresses and kurtas', image: img('banner2', 1600, 500), link: '/shop?gender=Women', order: 2 },
  { title: 'Sneakers under ₹1,500', image: img('banner3', 1600, 500), link: '/shop?maxPrice=1500', order: 3 },
]);

await Hero.create({
  title: 'Your style, your price.',
  subtitle: 'Fashion for men, women and kids at up to 70% off.',
  buttonText: 'Shop now',
  buttonLink: '/shop',
  image: img('hero', 900, 700),
});

console.log('Seeded. Admin login: admin@shop.com / admin123');
process.exit(0);
