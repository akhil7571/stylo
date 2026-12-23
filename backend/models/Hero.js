import mongoose from 'mongoose';

const heroSchema = new mongoose.Schema(
  {
    title: { type: String, default: 'Everything you need, delivered.' },
    subtitle: { type: String, default: 'Shop new arrivals across every category.' },
    buttonText: { type: String, default: 'Shop now' },
    buttonLink: { type: String, default: '#products' },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Hero', heroSchema);
