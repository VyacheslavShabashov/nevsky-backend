require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

// ============ MIDDLEWARE ============
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

// CORS — allow frontend
app.use(cors({
  origin: [
    process.env.CLIENT_URL,
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5500',
    /\.netlify\.app$/,
    /\.vercel\.app$/,
    /\.render\.com$/
  ],
  credentials: true
}));

// ============ ROUTES ============
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/products', require('./routes/products'));

// Health check
app.get('/', (req, res) => {
  res.json({
    name: 'Невский API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth (register, login, me, password, favorites)',
      orders: '/api/orders (create, list, details, cancel, stats)',
      products: '/api/products (list, details, seed)'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// ============ ERROR HANDLING ============
// 404
app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Endpoint не найден' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    ok: false,
    error: process.env.NODE_ENV === 'production' ? 'Ошибка сервера' : err.message
  });
});

// ============ START ============
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   🍫 Невский API v1.0.0             ║
  ║   Running on port ${PORT}              ║
  ║   ${new Date().toLocaleString('ru-RU')}     ║
  ╚══════════════════════════════════════╝
  `);
});
