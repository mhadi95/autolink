const express = require('express');
const helmet  = require('helmet');
const cors    = require('cors');
const morgan  = require('morgan');

const { globalLimiter } = require('./middleware/rateLimiter.middleware');
const { globalErrorHandler, notFound } = require('./middleware/error.middleware');

const authRoutes    = require('./routes/auth.routes');
const userRoutes    = require('./routes/user.routes');
const vehicleRoutes = require('./routes/vehicle.routes');
const bookingRoutes = require('./routes/booking.routes');
const reviewRoutes  = require('./routes/review.routes');

const app = express();

// ── Security & Utility Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(globalLimiter);

// ── Request Logging (development only) ─────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Body Parsers ────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health Check ────────────────────────────────────────────────────────────
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success:   true,
    message:   'AutoLink API is running.',
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/v1/auth',     authRoutes);
app.use('/api/v1/users',    userRoutes);
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/reviews',  reviewRoutes);

// ── 404 & Global Error Handler ───────────────────────────────────────────────
app.use(notFound);
app.use(globalErrorHandler);

module.exports = app;
