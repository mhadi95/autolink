const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Helper: calculate rental days between two dates
const calcDays = (start, end) =>
  Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));

// Helper: check if requested dates overlap with an existing confirmed booking
const hasDateConflict = async (vehicleId, startDate, endDate, excludeBookingId = null) => {
  const query = {
    vehicle_id: vehicleId,
    status:     { $in: ['Pending', 'Confirmed', 'Active'] },
    $or: [
      { start_date: { $lt: new Date(endDate) }, end_date: { $gt: new Date(startDate) } },
    ],
  };
  if (excludeBookingId) query._id = { $ne: excludeBookingId };

  const conflict = await Booking.findOne(query);
  return !!conflict;
};

// @desc    Create a new booking
// @route   POST /api/v1/bookings
// @access  Customer only
const createBooking = asyncHandler(async (req, res, next) => {
  const { vehicle_id, start_date, end_date, payment_method } = req.body;

  const vehicle = await Vehicle.findById(vehicle_id);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));

  if (!vehicle.is_available) {
    return next(new AppError('This vehicle is currently not available for booking.', 409));
  }

  if (await hasDateConflict(vehicle_id, start_date, end_date)) {
    return next(new AppError('Vehicle is already booked for the requested dates.', 409));
  }

  const days        = calcDays(start_date, end_date);
  const total_price = days * vehicle.daily_rate;

  const booking = await Booking.create({
    customer_id: req.user.userId,
    vehicle_id,
    start_date,
    end_date,
    total_price,
    payment_method,
  });

  res.status(201).json({ success: true, data: booking });
});

// @desc    Get bookings (role-aware)
// @route   GET /api/v1/bookings
// @access  Private
const getBookings = asyncHandler(async (req, res) => {
  let filter = {};

  if (req.user.role === 'customer') {
    filter.customer_id = req.user.userId;
  } else {
    // Dealer: find all vehicles owned by this dealer, then get their bookings
    const dealerVehicles = await Vehicle.find({ dealer_id: req.user.userId }).select('_id');
    const vehicleIds     = dealerVehicles.map((v) => v._id);
    filter.vehicle_id    = { $in: vehicleIds };
  }

  const bookings = await Booking.find(filter)
    .populate('vehicle_id', 'make model year city daily_rate')
    .sort({ created_at: -1 });

  res.status(200).json({ success: true, total: bookings.length, data: bookings });
});

// @desc    Get a single booking (involved parties only)
// @route   GET /api/v1/bookings/:id
// @access  Private – Customer or owning Dealer
const getBookingById = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid booking ID: ${req.params.id}.`, 400));
  }

  const booking = await Booking.findById(req.params.id)
    .populate('customer_id', 'full_name email phone_number')
    .populate({
      path:   'vehicle_id',
      select: 'make model year city daily_rate dealer_id',
    });

  if (!booking) return next(new AppError('Booking not found.', 404));

  const isCustomer = booking.customer_id._id.toString() === req.user.userId.toString();
  const isDealer   = booking.vehicle_id.dealer_id?.toString() === req.user.userId.toString();

  if (!isCustomer && !isDealer) {
    return next(new AppError('You are not authorised to view this booking.', 403));
  }

  res.status(200).json({ success: true, data: booking });
});

// @desc    Update booking status (Dealer only)
// @route   PATCH /api/v1/bookings/:id/status
// @access  Dealer – vehicle owner
const updateBookingStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  const booking = await Booking.findById(req.params.id).populate('vehicle_id', 'dealer_id');
  if (!booking) return next(new AppError('Booking not found.', 404));

  if (booking.vehicle_id.dealer_id?.toString() !== req.user.userId.toString()) {
    return next(new AppError('You are not authorised to update this booking.', 403));
  }

  if (!Booking.isValidTransition(booking.status, status)) {
    return next(
      new AppError(
        `Invalid status transition: cannot move from '${booking.status}' to '${status}'.`,
        400
      )
    );
  }

  booking.status = status;
  await booking.save();

  // When booking completes, mark vehicle available again
  if (status === 'Completed' || status === 'Rejected') {
    await Vehicle.findByIdAndUpdate(booking.vehicle_id._id, { is_available: true });
  }

  res.status(200).json({
    success: true,
    message: `Booking status updated to ${status}.`,
    data:    booking,
  });
});

// @desc    Cancel a booking (Customer only)
// @route   PATCH /api/v1/bookings/:id/cancel
// @access  Customer – booking owner
const cancelBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return next(new AppError('Booking not found.', 404));

  if (booking.customer_id.toString() !== req.user.userId.toString()) {
    return next(new AppError('You are not authorised to cancel this booking.', 403));
  }

  if (!['Pending', 'Confirmed'].includes(booking.status)) {
    return next(
      new AppError(
        `Cannot cancel a booking with status '${booking.status}'. Only Pending or Confirmed bookings can be cancelled.`,
        400
      )
    );
  }

  booking.status        = 'Cancelled';
  booking.cancel_reason = req.body.reason || '';
  await booking.save();

  // Restore vehicle availability
  await Vehicle.findByIdAndUpdate(booking.vehicle_id, { is_available: true });

  res.status(200).json({ success: true, message: 'Booking cancelled successfully.' });
});

module.exports = { createBooking, getBookings, getBookingById, updateBookingStatus, cancelBooking };
