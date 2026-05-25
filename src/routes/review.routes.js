const express = require('express');
const { createReview, getVehicleReviews, deleteReview } = require('../controllers/review.controller');
const { createReviewValidator } = require('../validators/review.validator');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Public
router.get('/vehicle/:vehicleId', getVehicleReviews);

// Protected
router.post('/',    protect, authorize('customer'), createReviewValidator, validate, createReview);
router.delete('/:id', protect, authorize('customer'), deleteReview);

module.exports = router;
