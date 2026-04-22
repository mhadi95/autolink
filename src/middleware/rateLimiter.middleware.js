const rateLimit = require('express-rate-limit');

// Global rate limiter: 200 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success:    false,
    error_code: 429,
    message:    'Too many requests from this IP. Please try again after 15 minutes.',
    timestamp:  new Date().toISOString(),
  },
});

// Stricter limiter for auth routes: 10 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success:    false,
    error_code: 429,
    message:    'Too many login attempts. Please try again after 15 minutes.',
    timestamp:  new Date().toISOString(),
  },
});

module.exports = { globalLimiter, authLimiter };
