const { body } = require('express-validator');

const RESTRICTED_FIELDS = ['email', 'role', 'password', 'is_active'];

const updateProfileValidator = [
  body('full_name')
    .optional()
    .trim()
    .notEmpty().withMessage('Full name cannot be blank.')
    .isLength({ max: 100 }).withMessage('Full name cannot exceed 100 characters.'),

  body('phone_number')
    .optional()
    .trim()
    .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid phone number.'),

  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Address cannot exceed 200 characters.'),

  body(...RESTRICTED_FIELDS)
    .not().exists().withMessage('You cannot update restricted fields (email, role, password).'),
];

const changePasswordValidator = [
  body('current_password')
    .notEmpty().withMessage('Current password is required.'),

  body('new_password')
    .notEmpty().withMessage('New password is required.')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('New password must contain at least one uppercase letter.')
    .matches(/[0-9]/).withMessage('New password must contain at least one number.'),
];

module.exports = { updateProfileValidator, changePasswordValidator };
