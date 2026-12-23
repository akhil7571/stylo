
import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9][0-9]{9}$/
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: /^[1-9][0-9]{5}$/
    },
    house: {
      type: String,
      required: true,
      trim: true
    },
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    landmark: {
      type: String,
      default: '',
      trim: true
    },
    type: {
      type: String,
      enum: ['Home', 'Work', 'Other'],
      default: 'Home'
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product'
        },
        name: String,
        brand: String,
        image: String,
        size: String,
        qty: Number,
        price: Number,
        mrp: Number
      }
    ],

    total: {
      type: Number,
      required: true
    },

    address: {
      type: addressSchema,
      required: true
    },

    payment: {
      type: String,
      default: 'Cash on delivery'
    },

    status: {
      type: String,
      enum: ['Placed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
