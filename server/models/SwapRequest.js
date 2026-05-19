const mongoose = require('mongoose');
const { REQUEST_STATUS, SESSION_MODES } = require('../config/constants');

const swapRequestSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  offeredSkill: { type: String, required: true, trim: true },
  requestedSkill: { type: String, required: true, trim: true },
  message: { type: String, maxlength: 500, trim: true },
  sessionDuration: { type: Number, default: 60 }, // minutes
  preferredMode: { type: String, enum: Object.values(SESSION_MODES), default: SESSION_MODES.ONLINE },
  preferredDates: [Date],
  status: {
    type: String,
    enum: Object.values(REQUEST_STATUS),
    default: REQUEST_STATUS.PENDING,
  },
  declineReason: String,
  acceptedAt: Date,
  completedAt: Date,
}, { timestamps: true });

swapRequestSchema.index({ from: 1, to: 1 });
swapRequestSchema.index({ status: 1 });
swapRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SwapRequest', swapRequestSchema);
