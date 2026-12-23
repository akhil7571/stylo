import { Router } from 'express';
import razorpay from '../config/Razorpay.js';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

const router = Router();

router.get('/test', protect, async (req, res) => {
  try {
    await razorpay.orders.all({ count: 1 });

    res.json({
      success: true,
      message: 'Razorpay connected successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.error?.description || error.message
    });
  }
});

router.post('/create-order', protect, async (req, res) => {
  try {
    const { address, payment } = req.body;

    if (!address || typeof address !== 'object' || Array.isArray(address)) {
      return res.status(400).json({
        message: 'Please add delivery address'
      });
    }

    if (!['upi', 'card', 'netbanking'].includes(payment)) {
      return res.status(400).json({
        message: 'Invalid payment method'
      });
    }

    const user = await User.findById(req.user._id)
      .populate('bag.product');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const lines = user.bag.filter(i => i.product);

    if (!lines.length) {
      return res.status(400).json({
        message: 'Your bag is empty'
      });
    }

    const stockRequirements = new Map();

    for (const item of lines) {
      if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 10) {
        return res.status(400).json({
          message: 'Invalid quantity'
        });
      }

      const id = String(item.product._id);
      const qty = (stockRequirements.get(id) || 0) + item.qty;

      stockRequirements.set(id, qty);

      if (item.product.stock < qty) {
        return res.status(400).json({
          message: `${item.product.name} is out of stock`
        });
      }
    }

    const items = lines.map(item => ({
      product: item.product._id,
      name: item.product.name,
      brand: item.product.brand,
      image: item.product.image,
      size: item.size,
      qty: item.qty,
      price: item.product.price,
      mrp: item.product.mrp || item.product.price
    }));

    const amount = items.reduce(
      (sum, item) =>
        sum + Math.round(item.price * 100) * item.qty,
      0
    );

    if (!Number.isSafeInteger(amount) || amount < 100) {
      return res.status(400).json({
        message: 'Invalid payment amount'
      });
    }

    const pendingOrder = new Order({
      user: user._id,
      items,
      total: amount / 100,
      address,
      payment: 'Online',
      paymentStatus: 'Pending',
      status: 'Payment Pending',
      currency: 'INR'
    });

    await pendingOrder.validate();

    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: String(pendingOrder._id)
    });

    pendingOrder.razorpayOrderId = razorpayOrder.id;

    await pendingOrder.save();

    res.status(201).json({
      success: true,
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    console.error(
      'Razorpay Error:',
      error.error?.description || error.message
    );

    res.status(400).json({
      success: false,
      message:
        error.error?.description ||
        error.message ||
        'Unable to create payment order'
    });
  }
});

router.post('/verify', protect, (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Payment verification is not implemented yet'
  });
  
});



export default router;