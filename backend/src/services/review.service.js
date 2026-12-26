const mongoose = require('mongoose');
const reviewSchema = new mongoose.Schema({
  tripId: { type: Number, required: true, index: true },
  reviewerId: { type: Number, required: true, index: true },
  reviewedUserId: { type: Number, required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '', maxlength: 1000, trim: true }
}, { timestamps: true });
reviewSchema.index({ tripId: 1, reviewerId: 1 }, { unique: true });
module.exports = mongoose.model('Review', reviewSchema);
