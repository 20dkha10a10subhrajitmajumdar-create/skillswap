const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reported: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: {
    type: String,
    enum: ['spam', 'fake_profile', 'harassment', 'skill_misrepresentation', 'inappropriate_content', 'scam', 'other'],
    required: true,
  },
  description: { type: String, maxlength: 500 },
  evidence: [{ url: String, type: String }],
  status: { type: String, enum: ['pending', 'investigating', 'resolved', 'dismissed'], default: 'pending' },
  adminNote: String,
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
  severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
}, { timestamps: true });

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reported: 1 });

module.exports = mongoose.model('Report', reportSchema);
