const mongoose = require('mongoose');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Submit a review for a completed booking
// @route   POST /api/v1/reviews
// @access  Customer only
const createReview = asyncHandler(async (req, res, next) => {
  const { booking_id, rating, comment } = req.body;

  const booking = await Booking.findById(booking_id);
  if (!booking) return next(new AppError('Booking not found.', 404));

  if (booking.customer_id.toString() !== req.user.userId.toString()) {
    return next(new AppError('This booking does not belong to you.', 403));
  }

  if (booking.status !== 'Completed') {
    return next(new AppError('You can only review a completed booking.', 403));
  }

  // Check for duplicate review
  const existing = await Review.findOne({ booking_id });
  if (existing) {
    return next(new AppError('You have already submitted a review for this booking.', 409));
  }

  const review = await Review.create({
    booking_id,
    vehicle_id:  booking.vehicle_id,
    customer_id: req.user.userId,
    rating,
    comment,
  });

  res.status(201).json({ success: true, data: review });
});

// @desc    Get all reviews for a vehicle
// @route   GET /api/v1/reviews/vehicle/:vehicleId
// @access  Public
const getVehicleReviews = asyncHandler(async (req, res, next) => {
  const { vehicleId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
    return next(new AppError(`Invalid vehicle ID: ${vehicleId}.`, 400));
  }

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));

  const page  = Number(req.query.page)  || 1;
  const limit = Number(req.query.limit) || 10;
  const skip  = (page - 1) * limit;

  const total   = await Review.countDocuments({ vehicle_id: vehicleId });
  const reviews = await Review.find({ vehicle_id: vehicleId })
    .populate('customer_id', 'full_name')
    .select('-__v -vehicle_id -booking_id')
    .skip(skip)
    .limit(limit)
    .sort({ created_at: -1 });

  res.status(200).json({
    success:        true,
    total,
    average_rating: vehicle.average_rating,
    page,
    limit,
    data:           reviews,
  });
});

// @desc    Delete own review within 24 hours of submission
// @route   DELETE /api/v1/reviews/:id
// @access  Customer – review owner
const deleteReview = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid review ID: ${req.params.id}.`, 400));
  }

  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));

  if (review.customer_id.toString() !== req.user.userId.toString()) {
    return next(new AppError('You are not authorised to delete this review.', 403));
  }

  const hoursSinceCreation = (Date.now() - new Date(review.created_at)) / (1000 * 60 * 60);
  if (hoursSinceCreation > 24) {
    return next(new AppError('Reviews can only be deleted within 24 hours of submission.', 403));
  }

  await Review.findByIdAndDelete(req.params.id); // Triggers post hook to recalculate rating

  res.status(200).json({ success: true, message: 'Review deleted successfully.' });
});

module.exports = { createReview, getVehicleReviews, deleteReview };
