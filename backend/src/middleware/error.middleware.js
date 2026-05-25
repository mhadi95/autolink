const AppError = require('../utils/AppError');

// Handle Mongoose CastError (invalid ObjectId)
const handleCastError = (err) =>
  new AppError(`Invalid value for field '${err.path}': ${err.value}.`, 400);

// Handle Mongoose duplicate key error
const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return new AppError(`A record with this ${field} already exists.`, 409);
};

// Handle Mongoose validation errors
const handleValidationError = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('. ')}`, 400);
};

// Handle expired JWT
const handleJWTExpiredError = () =>
  new AppError('Your session has expired. Please log in again.', 401);

// Handle invalid JWT signature
const handleJWTError = () =>
  new AppError('Invalid token. Please log in again.', 401);

const globalErrorHandler = (err, req, res, next) => {
  let error = { ...err, message: err.message };

  if (err.name === 'CastError')           error = handleCastError(err);
  if (err.code === 11000)                 error = handleDuplicateKeyError(err);
  if (err.name === 'ValidationError')     error = handleValidationError(err);
  if (err.name === 'TokenExpiredError')   error = handleJWTExpiredError();
  if (err.name === 'JsonWebTokenError')   error = handleJWTError();

  const statusCode = error.statusCode || 500;
  const message    = error.message || 'An unexpected error occurred.';

  const response = {
    success:    false,
    error_code: statusCode,
    message,
    timestamp:  new Date().toISOString(),
  };

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

// 404 handler for undefined routes
const notFound = (req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found.`, 404));
};

module.exports = { globalErrorHandler, notFound };
