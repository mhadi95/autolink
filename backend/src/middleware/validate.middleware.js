const { validationResult } = require('express-validator');

// Reads express-validator results; if errors exist, returns 400 with all messages
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success:    false,
      error_code: 400,
      message:    'Validation failed.',
      errors:     errors.array().map((e) => ({ field: e.path, message: e.msg })),
      timestamp:  new Date().toISOString(),
    });
  }
  next();
};

module.exports = validate;
