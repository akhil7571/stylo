
import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, async (req, res) => {
  try {
    const { address } = req.body;

    if (!address || typeof address !== 'object' || Array.isArray(address)) {
      return res.status(400).json({
        message: 'Please add a delivery address'
      });
    }

    const requiredFields = [
      'name',
      'mobile',
      'pincode',
      'house',
      'street',
      'city',
      'state'
    ];

    for (const field of requiredFields) {
      if (
        typeof address[field] !== 'string' ||
        !address[field].trim()
      ) {
        return res.status(400).json({
          message: `Please enter ${field}`
        });
      }
    }

    const deliveryAddress = {
      name: address.name.trim(),
      mobile: address.mobile.trim(),
      pincode: address.pincode.trim(),
      house: address.house.trim(),
      street: address.street.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      landmark:
        typeof address.landmark === 'string'
          ? address.landmark.trim()
          : '',
      type: address.type || 'Home'
    };

    if (!/^[6-9][0-9]{9}$/.test(deliveryAddress.mobile)) {
      return res.status(400).json({
        message: 'Please enter a valid mobile number'
      });
    }

    if (!/^[1-9][0-9]{5}$/.test(deliveryAddress.pincode)) {
      return res.status(400).json({
        message: 'Please enter a valid PIN code'
      });
    }

    if (!['Home', 'Work', 'Other'].includes(deliveryAddress.type)) {
      return res.status(400).json({
        message: 'Invalid address type'
      });
    }

    const user = await User.findById(req.user._id)
      .populate('bag.product');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const lines = user.bag.filter((i) => i.product);

    if (!lines.length) {
      return res.status(400).json({
        message: 'Your bag is empty'
      });
    }

    const stockRequirements = new Map();

    for (const l of lines) {
      if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > 10) {
        return res.status(400).json({
          message: 'Invalid product quantity'
        });
      }

      const productId = String(l.product._id);

      const existing = stockRequirements.get(productId);

      stockRequirements.set(productId, {
        product: l.product,
        qty: (existing?.qty || 0) + l.qty
      });
    }

    for (const { product, qty } of stockRequirements.values()) {
      if (product.stock < qty) {
        return res.status(400).json({
          message: `${product.name} has only ${product.stock} left in stock`
        });
      }
    }

    const items = lines.map((l) => ({
      product: l.product._id,
      name: l.product.name,
      brand: l.product.brand,
      image: l.product.image,
      size: l.size,
      qty: l.qty,
      price: l.product.price,
      mrp: l.product.mrp || l.product.price
    }));

    const total = items.reduce(
      (s, i) => s + i.price * i.qty,
      0
    );

   const order = await Order.create({
  user: user._id,
  items,
  total,
  address: deliveryAddress,
  payment: 'Cash on delivery',
  paymentStatus: 'Pending',
  currency: 'INR',
  status: 'Placed'
});

    await Promise.all(
      Array.from(stockRequirements.values()).map(
        ({ product, qty }) =>
          Product.updateOne(
            { _id: product._id },
            { $inc: { stock: -qty } }
          )
      )
    );

    user.bag = [];

    await user.save();

    res.status(201).json(order);

  } catch (e) {
    res.status(400).json({
      message: e.message
    });
  }
});

router.get('/mine', protect, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json(orders);

  } catch (e) {
    res.status(500).json({
      message: e.message
    });
  }
});

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(orders);

  } catch (e) {
    res.status(500).json({
      message: e.message
    });
  }
});

router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    res.json(order);

  } catch (e) {
    res.status(400).json({
      message: e.message
    });
  }
});

export default router;


