const { body, query } = require('express-validator');

const createVehicleValidator = [
  body('make').trim().notEmpty().withMessage('Vehicle make is required.'),
  body('model').trim().notEmpty().withMessage('Vehicle model is required.'),
  body('year')
    .notEmpty().withMessage('Year is required.')
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('Year must be between 1990 and next year.'),
  body('daily_rate')
    .notEmpty().withMessage('Daily rate is required.')
    .isFloat({ min: 1 }).withMessage('Daily rate must be a positive number.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('type')
    .optional()
    .isIn(['Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Coupe', 'Convertible', 'Other'])
    .withMessage('Invalid vehicle type.'),
  body('transmission')
    .optional()
    .isIn(['Automatic', 'Manual'])
    .withMessage('Transmission must be Automatic or Manual.'),
  body('description')
    .optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),
];

const updateVehicleValidator = [
  body('make').optional().trim().notEmpty().withMessage('Make cannot be blank.'),
  body('model').optional().trim().notEmpty().withMessage('Model cannot be blank.'),
  body('year')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('Year must be between 1990 and next year.'),
  body('daily_rate').optional().isFloat({ min: 1 }).withMessage('Daily rate must be positive.'),
  body('is_available').optional().isBoolean().withMessage('is_available must be a boolean.'),
  body('description')
    .optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),
];

const listVehiclesValidator = [
  query('min_price').optional().isFloat({ min: 0 }).withMessage('min_price must be a non-negative number.'),
  query('max_price').optional().isFloat({ min: 0 }).withMessage('max_price must be a non-negative number.'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
];

module.exports = { createVehicleValidator, updateVehicleValidator, listVehiclesValidator };
