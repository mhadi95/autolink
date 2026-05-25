const { body } = require('express-validator');

const createBookingValidator = [
  body('vehicle_id')
    .notEmpty().withMessage('Vehicle ID is required.')
    .isMongoId().withMessage('Invalid vehicle ID format.'),

  body('start_date')
    .notEmpty().withMessage('Start date is required.')
    .isISO8601().withMessage('Start date must be a valid date (YYYY-MM-DD).')
    .custom((value) => {
      if (new Date(value) < new Date().setHours(0, 0, 0, 0)) {
        throw new Error('Start date cannot be in the past.');
      }
      return true;
    }),

  body('end_date')
    .notEmpty().withMessage('End date is required.')
    .isISO8601().withMessage('End date must be a valid date (YYYY-MM-DD).')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.start_date)) {
        throw new Error('End date must be after the start date.');
      }
      return true;
    }),

  body('payment_method')
    .notEmpty().withMessage('Payment method is required.')
    .isIn(['EasyPaisa', 'JazzCash', 'Cash'])
    .withMessage('Payment method must be EasyPaisa, JazzCash, or Cash.'),
];

const updateBookingStatusValidator = [
  body('status')
    .notEmpty().withMessage('Status is required.')
    .isIn(['Confirmed', 'Rejected', 'Completed'])
    .withMessage('Dealers can only set status to Confirmed, Rejected, or Completed.'),
];

const cancelBookingValidator = [
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Reason cannot exceed 300 characters.'),
];

module.exports = { createBookingValidator, updateBookingStatusValidator, cancelBookingValidator };
