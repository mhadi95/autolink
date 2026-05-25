const mongoose = require('mongoose');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all vehicles with filters and pagination
// @route   GET /api/v1/vehicles
// @access  Public
const getVehicles = asyncHandler(async (req, res) => {
  const { city, min_price, max_price, type, transmission, page = 1, limit = 10 } = req.query;

  const filter = { is_available: true };

  if (city)         filter.city         = { $regex: city, $options: 'i' };
  if (type)         filter.type         = type;
  if (transmission) filter.transmission = transmission;
  if (min_price || max_price) {
    filter.daily_rate = {};
    if (min_price) filter.daily_rate.$gte = Number(min_price);
    if (max_price) filter.daily_rate.$lte = Number(max_price);
  }

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Vehicle.countDocuments(filter);
  const vehicles = await Vehicle.find(filter)
    .select('-__v')
    .skip(skip)
    .limit(Number(limit))
    .sort({ created_at: -1 });

  res.status(200).json({
    success: true,
    total,
    page:    Number(page),
    limit:   Number(limit),
    data:    vehicles,
  });
});

// @desc    Create a new vehicle listing
// @route   POST /api/v1/vehicles
// @access  Dealer only
const createVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.create({ ...req.body, dealer_id: req.user.userId });

  res.status(201).json({
    success: true,
    data:    vehicle,
  });
});

// @desc    Get single vehicle with dealer info
// @route   GET /api/v1/vehicles/:id
// @access  Public
const getVehicleById = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid vehicle ID: ${req.params.id}.`, 400));
  }

  const vehicle = await Vehicle.findById(req.params.id)
    .select('-__v')
    .populate('dealer_id', 'full_name phone_number');

  if (!vehicle) {
    return next(new AppError('Vehicle not found.', 404));
  }

  // Rename populated field for cleaner response
  const data = vehicle.toObject();
  data.dealer = data.dealer_id;
  delete data.dealer_id;

  res.status(200).json({ success: true, data });
});

// @desc    Update a vehicle (owner dealer only)
// @route   PUT /api/v1/vehicles/:id
// @access  Dealer – Owner
const updateVehicle = asyncHandler(async (req, res, next) => {
  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) return next(new AppError('Vehicle not found.', 404));

  if (vehicle.dealer_id.toString() !== req.user.userId.toString()) {
    return next(new AppError('You are not authorised to update this vehicle.', 403));
  }

  // Prevent overwriting dealer_id
  delete req.body.dealer_id;

  const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
    new:           true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Vehicle updated successfully.',
    data:    updated,
  });
});

// @desc    Delete a vehicle (soft delete, owner dealer only)
// @route   DELETE /api/v1/vehicles/:id
// @access  Dealer – Owner
const deleteVehicle = asyncHandler(async (req, res, next) => {
  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) return next(new AppError('Vehicle not found.', 404));

  if (vehicle.dealer_id.toString() !== req.user.userId.toString()) {
    return next(new AppError('You are not authorised to delete this vehicle.', 403));
  }

  // Block deletion if active bookings exist
  const activeBooking = await Booking.findOne({
    vehicle_id: vehicle._id,
    status:     { $in: ['Confirmed', 'Active'] },
  });

  if (activeBooking) {
    return next(
      new AppError(
        'Cannot delete vehicle with active bookings. Complete or cancel all bookings first.',
        409
      )
    );
  }

  await Vehicle.findByIdAndUpdate(req.params.id, { is_deleted: true });

  res.status(200).json({
    success: true,
    message: 'Vehicle listing removed successfully.',
  });
});

module.exports = { getVehicles, createVehicle, getVehicleById, updateVehicle, deleteVehicle };
