const mongoose = require('mongoose');
const { SESSION_STATUS, SESSION_MODES } = require('../config/constants');

const sessionSchema = new mongoose.Schema({
  swapRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'SwapRequest', required: true },
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill: { type: String, required: true, trim: true },
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 60 }, // minutes
  mode: { type: String, enum: Object.values(SESSION_MODES), default: SESSION_MODES.ONLINE },
  meetingLink: String,
  location: String,
  status: { type: String, enum: Object.values(SESSION_STATUS), default: SESSION_STATUS.UPCOMING },
  notes: { type: String, maxlength: 1000 },
  startedAt: Date,
  endedAt: Date,
  actualDuration: Number,
  hostReviewed: { type: Boolean, default: false },
  participantReviewed: { type: Boolean, default: false },
}, { timestamps: true });

sessionSchema.index({ host: 1, scheduledAt: 1 });
sessionSchema.index({ participant: 1, scheduledAt: 1 });
sessionSchema.index({ status: 1 });

module.exports = mongoose.model('Session', sessionSchema);
