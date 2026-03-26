const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Введите имя'],
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: [true, 'Введите email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Некорректный email']
  },
  password: {
    type: String,
    required: [true, 'Введите пароль'],
    minlength: [6, 'Пароль минимум 6 символов'],
    select: false // don't return password by default
  },
  phone: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: '😊'
  },
  tier: {
    type: String,
    enum: ['Standard', 'Silver', 'Gold', 'Platinum'],
    default: 'Standard'
  },
  streak: {
    type: Number,
    default: 1
  },
  favorites: [{
    type: String // product IDs
  }],
  // KBJU goals
  goals: {
    kcal: { type: Number, default: 2000 },
    protein: { type: Number, default: 90 },
    fat: { type: Number, default: 70 },
    carbs: { type: Number, default: 250 }
  }
}, {
  timestamps: true // createdAt, updatedAt
});

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update tier based on order count
userSchema.methods.updateTier = function(orderCount) {
  if (orderCount >= 20) this.tier = 'Platinum';
  else if (orderCount >= 10) this.tier = 'Gold';
  else if (orderCount >= 3) this.tier = 'Silver';
  else this.tier = 'Standard';
};

// Return safe user object (no password)
userSchema.methods.toSafe = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
