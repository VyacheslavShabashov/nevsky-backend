const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  emoji: { type: String },
  price: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 },
  kcal: { type: Number, default: 0 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  
  // Totals
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  itemCount: { type: Number, required: true },
  promoCode: { type: String },

  // Contact info
  contact: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String }
  },

  // Delivery
  delivery: {
    type: { type: String, enum: ['delivery', 'pickup'], required: true },
    address: { type: String },
    point: { type: String }, // pickup point name
    pointAddress: { type: String },
    lat: { type: Number },
    lng: { type: Number }
  },

  // Payment
  payment: {
    method: { type: String, enum: ['cash', 'card'], required: true },
    cardLast4: { type: String }
  },

  // Status tracking
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'preparing', 'shipping', 'delivered', 'cancelled'],
    default: 'placed'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    comment: String
  }]
}, {
  timestamps: true
});

// Generate order number before save
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    this.orderNumber = 'НК-' + Date.now().toString(36).toUpperCase();
  }
  if (this.isNew) {
    this.statusHistory = [{ status: 'placed', timestamp: new Date(), comment: 'Заказ создан' }];
  }
  next();
});

// Method to update status
orderSchema.methods.updateStatus = function(newStatus, comment = '') {
  const statusOrder = ['placed', 'confirmed', 'preparing', 'shipping', 'delivered'];
  const currentIdx = statusOrder.indexOf(this.status);
  const newIdx = statusOrder.indexOf(newStatus);
  
  if (newStatus === 'cancelled' || newIdx > currentIdx) {
    this.status = newStatus;
    this.statusHistory.push({
      status: newStatus,
      timestamp: new Date(),
      comment: comment || this.getStatusLabel(newStatus)
    });
    return true;
  }
  return false;
};

orderSchema.methods.getStatusLabel = function(status) {
  const labels = {
    placed: 'Заказ принят',
    confirmed: 'Оплата подтверждена',
    preparing: 'Заказ готовится',
    shipping: 'Курьер в пути',
    delivered: 'Доставлен',
    cancelled: 'Отменён'
  };
  return labels[status] || status;
};

module.exports = mongoose.model('Order', orderSchema);
