const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, maxlength: 1000, trim: true },
  skill: { type: String, trim: true },
  tags: [{ type: String, enum: ['patient', 'knowledgeable', 'punctual', 'engaging', 'prepared', 'communicative'] }],
  isPublic: { type: Boolean, default: true },
}, { timestamps: true });

reviewSchema.index({ reviewee: 1, createdAt: -1 });
reviewSchema.index({ reviewer: 1 });

reviewSchema.post('save', async function () {
  const User = mongoose.model('User');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { reviewee: this.reviewee } },
    { $group: { _id: '$reviewee', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats.length > 0) {
    await User.findByIdAndUpdate(this.reviewee, {
      reputation: Math.round(stats[0].avg * 10) / 10,
      totalReviews: stats[0].count,
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
