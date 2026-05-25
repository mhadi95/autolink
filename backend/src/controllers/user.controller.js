const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get current authenticated user's profile
// @route   GET /api/v1/users/me
// @access  Private
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.userId);

  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Update current user's profile (non-sensitive fields only)
// @route   PUT /api/v1/users/me
// @access  Private
const updateMe = asyncHandler(async (req, res, next) => {
  // Strip any restricted fields that should not be updated here
  const { email, role, password, is_active, ...safeFields } = req.body;

  if (email || role || password || is_active !== undefined) {
    return next(new AppError('You cannot update email, role, or password via this endpoint.', 400));
  }

  const user = await User.findByIdAndUpdate(req.user.userId, safeFields, {
    new:          true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data:    user,
  });
});

// @desc    Change password (requires current password verification)
// @route   PATCH /api/v1/users/me/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res, next) => {
  const { current_password, new_password } = req.body;

  const user = await User.findById(req.user.userId).select('+password');

  if (!(await user.comparePassword(current_password))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  if (current_password === new_password) {
    return next(new AppError('New password must be different from the current password.', 400));
  }

  user.password = new_password;
  await user.save(); // Triggers bcrypt pre-save hook

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

module.exports = { getMe, updateMe, changePassword };
