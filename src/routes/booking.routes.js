const express = require('express');
const {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
} = require('../controllers/booking.controller');
const {
  createBookingValidator,
  updateBookingStatusValidator,
  cancelBookingValidator,
} = require('../validators/booking.validator');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// All booking routes require authentication
router.use(protect);

router.post('/',   authorize('customer'), createBookingValidator, validate, createBooking);
router.get('/',    getBookings);
router.get('/:id', getBookingById);

router.patch('/:id/status', authorize('dealer'),   updateBookingStatusValidator, validate, updateBookingStatus);
router.patch('/:id/cancel', authorize('customer'), cancelBookingValidator,       validate, cancelBooking);

module.exports = router;
