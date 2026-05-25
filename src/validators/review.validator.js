const { body } = require('express-validator');

const createReviewValidator = [
  body('booking_id')
    .notEmpty().withMessage('Booking ID is required.')
    .isMongoId().withMessage('Invalid booking ID format.'),

  body('rating')
    .notEmpty().withMessage('Rating is required.')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5.'),

  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters.'),
];

module.exports = { createReviewValidator };
