const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productId: { type: String, unique: true, required: true }, // p1, p2...
  name: { type: String, required: true },
  description: { type: String },
  emoji: { type: String },
  price: { type: Number, required: true },
  category: { type: String, enum: ['батончик', 'пастила', 'ягоды'], required: true },
  nutrition: {
    kcal: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 }
  },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  isNew: { type: Boolean, default: false },
  isPopular: { type: Boolean, default: false },
  inStock: { type: Boolean, default: true },
  imageUrl: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
