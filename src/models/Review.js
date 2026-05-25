const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    booking_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking reference is required'],
      unique: true, // One review per booking
    },
    vehicle_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle reference is required'],
    },
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

// After saving a review, recalculate the vehicle's average rating
reviewSchema.statics.recalculateVehicleRating = async function (vehicleId) {
  const Vehicle = require('./Vehicle');
  const stats = await this.aggregate([
    { $match: { vehicle_id: vehicleId } },
    {
      $group: {
        _id: '$vehicle_id',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Vehicle.findByIdAndUpdate(vehicleId, {
      average_rating: Math.round(stats[0].avgRating * 10) / 10,
      total_reviews: stats[0].count,
    });
  } else {
    await Vehicle.findByIdAndUpdate(vehicleId, {
      average_rating: 0,
      total_reviews: 0,
    });
  }
};

reviewSchema.post('save', async function () {
  await this.constructor.recalculateVehicleRating(this.vehicle_id);
});

reviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await doc.constructor.recalculateVehicleRating(doc.vehicle_id);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
