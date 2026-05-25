const mongoose = require('mongoose');

const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled', 'Rejected'];

// Define valid state transitions to enforce booking lifecycle
const VALID_TRANSITIONS = {
  Pending:   ['Confirmed', 'Rejected', 'Cancelled'],
  Confirmed: ['Active', 'Cancelled'],
  Active:    ['Completed'],
  Completed: [], 
  Cancelled: [],
  Rejected:  [],
};

const bookingSchema = new mongoose.Schema(
  {
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required'],
    },
    vehicle_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle reference is required'],
    },
    start_date: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    end_date: {
      type: Date,
      required: [true, 'End date is required'],
    },
    total_price: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative'],
    },
    payment_method: {
      type: String,
      enum: {
        values: ['EasyPaisa', 'JazzCash', 'Cash'],
        message: 'Payment method must be EasyPaisa, JazzCash, or Cash',
      },
      required: [true, 'Payment method is required'],
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
    },
    cancel_reason: {
      type: String,
      trim: true,
    },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

// Static helper: check if a status transition is valid
bookingSchema.statics.isValidTransition = function (currentStatus, newStatus) {
  return VALID_TRANSITIONS[currentStatus]?.includes(newStatus) ?? false;
};

module.exports = mongoose.model('Booking', bookingSchema);
