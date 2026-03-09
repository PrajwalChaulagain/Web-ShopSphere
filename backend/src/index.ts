import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
// import cookieParser from 'cookie-parser'; // Install: npm install cookie-parser @types/cookie-parser
import authRoutes from './routes/auth.route';
import profileRoutes from './routes/profile.route';
import adminRoutes from './routes/admin.route';
import categoryRoutes from './routes/category.route';
import productRoutes from './routes/product.route';
import cartRoutes from './routes/cart.route';
import orderRoutes from './routes/order.route';
import paymentRoutes from './routes/payment.route';
import reportRoutes from './routes/report.route';

const app = express();

// CORS configuration - Enhanced to handle all scenarios
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1 || origin.includes('localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-Requested-With'],
  exposedHeaders: ['Set-Cookie'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Middleware
app.use(express.json());
// app.use(cookieParser()); // Uncomment after installing cookie-parser

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/reports', reportRoutes);

// Serve static files for uploaded profiles and product images
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Debug endpoint - list all products (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/debug/products', async (req, res) => {
    try {
      const ProductModel = require('./models/product.model').ProductModel;
      const count = await ProductModel.countDocuments();
      const products = await ProductModel.find().populate('category', 'name slug').limit(10);
      res.json({
        debug: true,
        totalProducts: count,
        lastProducts: products,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
}

// Global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.statusCode || err.status || 500;
  console.error(`❌ Error [${statusCode}]:`, err.message || err);

  res.status(statusCode).json({
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err : undefined,
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.path,
  });
});

export default app;