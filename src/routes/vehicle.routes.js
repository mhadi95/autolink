const express = require('express');
const {
  getVehicles,
  createVehicle,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
} = require('../controllers/vehicle.controller');
const {
  createVehicleValidator,
  updateVehicleValidator,
  listVehiclesValidator,
} = require('../validators/vehicle.validator');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Public routes
router.get('/',    listVehiclesValidator, validate, getVehicles);
router.get('/:id', getVehicleById);

// Dealer-only routes
router.post('/',    protect, authorize('dealer'), createVehicleValidator, validate, createVehicle);
router.put('/:id',  protect, authorize('dealer'), updateVehicleValidator, validate, updateVehicle);
router.delete('/:id', protect, authorize('dealer'), deleteVehicle);

module.exports = router;
