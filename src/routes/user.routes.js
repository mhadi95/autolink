const express = require('express');
const { getMe, updateMe, changePassword } = require('../controllers/user.controller');
const { updateProfileValidator, changePasswordValidator } = require('../validators/user.validator');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// All user routes require authentication
router.use(protect);

router.get('/me',                  getMe);
router.put('/me',                  updateProfileValidator,  validate, updateMe);
router.patch('/me/change-password', changePasswordValidator, validate, changePassword);

module.exports = router;
