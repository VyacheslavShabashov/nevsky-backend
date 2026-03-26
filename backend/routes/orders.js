const express = require('express');
const { body } = require('express-validator');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All order routes require auth
router.use(protect);

// ============ CREATE ORDER ============
router.post('/', async (req, res) => {
  try {
    const { items, contact, delivery, payment, promoCode, discount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ ok: false, error: 'Корзина пуста' });
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const total = subtotal - (discount || 0);
    const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

    const order = await Order.create({
      user: req.user._id,
      items: items.map(i => ({
        productId: i.id || i.productId,
        name: i.name,
        emoji: i.em || i.emoji,
        price: i.price,
        qty: i.qty,
        kcal: i.kcal || 0
      })),
      subtotal,
      discount: discount || 0,
      total,
      itemCount,
      promoCode,
      contact: {
        name: contact.n || contact.name,
        phone: contact.ph || contact.phone,
        email: contact.em || contact.email
      },
      delivery: {
        type: delivery.type,
        address: delivery.address,
        point: delivery.point,
        pointAddress: delivery.pointAddress,
        lat: delivery.lat,
        lng: delivery.lng
      },
      payment: {
        method: payment.method || (payment === 'cash' ? 'cash' : 'card'),
        cardLast4: payment.cardLast4
      }
    });

    // Update user's tier based on order count
    const orderCount = await Order.countDocuments({ user: req.user._id });
    const user = await User.findById(req.user._id);
    user.updateTier(orderCount);
    await user.save();

    // Auto-progress statuses (simulation for demo)
    const statusProgression = [
      { status: 'confirmed', delay: 5000, comment: 'Оплата подтверждена' },
      { status: 'preparing', delay: 15000, comment: 'Начинаем сборку' },
      { status: 'shipping', delay: 30000, comment: 'Курьер выехал' },
      { status: 'delivered', delay: 60000, comment: 'Заказ доставлен' }
    ];

    statusProgression.forEach(({ status, delay, comment }) => {
      setTimeout(async () => {
        try {
          const o = await Order.findById(order._id);
          if (o && o.status !== 'cancelled') {
            o.updateStatus(status, comment);
            await o.save();
          }
        } catch (e) { /* ignore timing errors */ }
      }, delay);
    });

    res.status(201).json({ ok: true, order });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ ok: false, error: 'Ошибка создания заказа' });
  }
});

// ============ GET MY ORDERS ============
router.get('/', async (req, res) => {
  try {
    const { status } = req.query; // filter: active, completed, all
    let query = { user: req.user._id };

    if (status === 'active') {
      query.status = { $nin: ['delivered', 'cancelled'] };
    } else if (status === 'completed') {
      query.status = { $in: ['delivered', 'cancelled'] };
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json({ ok: true, orders, count: orders.length });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка загрузки заказов' });
  }
});

// ============ GET ORDER BY ID ============
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ ok: false, error: 'Заказ не найден' });
    }

    res.json({ ok: true, order });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка загрузки заказа' });
  }
});

// ============ GET ORDER BY ORDER NUMBER ============
router.get('/number/:orderNumber', async (req, res) => {
  try {
    const order = await Order.findOne({
      orderNumber: req.params.orderNumber,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ ok: false, error: 'Заказ не найден' });
    }

    res.json({ ok: true, order });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка загрузки заказа' });
  }
});

// ============ CANCEL ORDER ============
router.post('/:id/cancel', async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ ok: false, error: 'Заказ не найден' });
    }

    if (['shipping', 'delivered'].includes(order.status)) {
      return res.status(400).json({ ok: false, error: 'Заказ уже нельзя отменить' });
    }

    order.updateStatus('cancelled', 'Отменён пользователем');
    await order.save();

    res.json({ ok: true, order });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка отмены заказа' });
  }
});

// ============ ORDER STATS ============
router.get('/stats/summary', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id });
    const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length;
    const avgCheck = totalOrders > 0 ? Math.round(totalSpent / totalOrders) : 0;

    res.json({
      ok: true,
      stats: { totalOrders, activeOrders, totalSpent, avgCheck }
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка статистики' });
  }
});

module.exports = router;
