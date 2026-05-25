const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Helper: sign JWT
const signToken = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
const register = asyncHandler(async (req, res, next) => {
  const { full_name, email, password, role, phone_number } = req.body;

  const user = await User.create({ full_name, email, password, role, phone_number });

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      _id:       user._id,
      full_name: user.full_name,
      email:     user.email,
      role:      user.role,
    },
  });
});

// @desc    Login user and return JWT
// @route   POST /api/v1/auth/login
// @access  Public
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Explicitly select password (excluded by default in schema)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.is_active) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 403));
  }

  const token = signToken(user._id, user.role);

  res.status(200).json({
    success: true,
    token,
    data: {
      _id:  user._id,
      role: user.role,
    },
  });
});

module.exports = { register, login };
