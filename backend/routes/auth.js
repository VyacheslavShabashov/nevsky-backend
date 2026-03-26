const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, generateToken } = require('../middleware/auth');

const router = express.Router();

// ============ REGISTER ============
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Введите имя'),
  body('email').isEmail().withMessage('Некорректный email'),
  body('password').isLength({ min: 6 }).withMessage('Пароль минимум 6 символов')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array()[0].msg });
    }

    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ ok: false, error: 'Аккаунт с таким email уже существует' });
    }

    // Create user
    const user = await User.create({ name, email: email.toLowerCase(), password });
    const token = generateToken(user._id);

    res.status(201).json({
      ok: true,
      token,
      user: user.toSafe()
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

// ============ LOGIN ============
router.post('/login', [
  body('email').isEmail().withMessage('Введите email'),
  body('password').notEmpty().withMessage('Введите пароль')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ ok: false, error: 'Аккаунт не найден. Зарегистрируйтесь.' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ ok: false, error: 'Неверный пароль' });
    }

    const token = generateToken(user._id);

    res.json({
      ok: true,
      token,
      user: user.toSafe()
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

// ============ GET PROFILE ============
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ ok: true, user: user.toSafe() });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

// ============ UPDATE PROFILE ============
router.put('/me', protect, [
  body('name').optional().trim().notEmpty().withMessage('Имя не может быть пустым')
], async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'avatar', 'goals'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ ok: true, user: user.toSafe() });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

// ============ CHANGE PASSWORD ============
router.put('/password', protect, [
  body('oldPassword').notEmpty().withMessage('Введите текущий пароль'),
  body('newPassword').isLength({ min: 6 }).withMessage('Новый пароль минимум 6 символов')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array()[0].msg });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(req.body.oldPassword);
    if (!isMatch) {
      return res.status(400).json({ ok: false, error: 'Неверный текущий пароль' });
    }

    user.password = req.body.newPassword;
    await user.save();

    res.json({ ok: true, message: 'Пароль изменён' });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

// ============ TOGGLE FAVORITE ============
router.post('/favorites/:productId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const idx = user.favorites.indexOf(req.params.productId);
    if (idx > -1) {
      user.favorites.splice(idx, 1);
    } else {
      user.favorites.push(req.params.productId);
    }
    await user.save();
    res.json({ ok: true, favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

// ============ DELETE ACCOUNT ============
router.delete('/me', protect, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ ok: true, message: 'Аккаунт удалён' });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сервера' });
  }
});

module.exports = router;
