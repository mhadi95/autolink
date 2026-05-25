const express = require('express');
const { register, login } = require('../controllers/auth.controller');
const { registerValidator, loginValidator } = require('../validators/auth.validator');
const validate = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');

const router = express.Router();

// Apply strict rate limiting to all auth routes
router.use(authLimiter);

router.post('/register', registerValidator, validate, register);
router.post('/login',    loginValidator,    validate, login);

module.exports = router;
