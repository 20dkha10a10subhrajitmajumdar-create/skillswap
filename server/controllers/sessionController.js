const Session = require('../models/Session');
const SwapRequest = require('../models/SwapRequest');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { sendEmail, emailTemplates } = require('../services/emailService');
const User = require('../models/User');
const { SESSION_STATUS, REQUEST_STATUS } = require('../config/constants');

// POST /api/sessions
exports.createSession = asyncHandler(async (req, res) => {
  const { swapRequestId, skill, scheduledAt, duration, mode, meetingLink, location, notes } = req.body;

  const swapRequest = await SwapRequest.findById(swapRequestId)
    .populate('from to', 'name email');
  if (!swapRequest) return sendError(res, 404, 'Swap request not found.');
  if (swapRequest.status !== REQUEST_STATUS.ACCEPTED) return sendError(res, 400, 'Swap request must be accepted first.');

  const isParticipant = [swapRequest.from._id.toString(), swapRequest.to._id.toString()].includes(req.user._id.toString());
  if (!isParticipant) return sendError(res, 403, 'Access denied.');

  const session = await Session.create({
    swapRequest: swapRequestId,
    host: req.user._id,
    participant: req.user._id.toString() === swapRequest.from._id.toString() ? swapRequest.to._id : swapRequest.from._id,
    skill, scheduledAt: new Date(scheduledAt), duration, mode, meetingLink, location, notes,
  });

  const populated = await session.populate('host participant', 'name username avatar email');

  // Send reminders (in production, use a cron job)
  try {
    const partner = req.user._id.toString() === swapRequest.from._id.toString() ? swapRequest.to : swapRequest.from;
    const tmpl = emailTemplates.sessionReminder(partner.name, skill, req.user.name, scheduledAt);
    await sendEmail({ to: partner.email, ...tmpl });
  } catch { /* non-blocking */ }

  sendSuccess(res, 201, 'Session scheduled!', { session: populated });
});

// GET /api/sessions
exports.getSessions = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = {
    $or: [{ host: req.user._id }, { participant: req.user._id }],
  };
  if (status) filter.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [sessions, total] = await Promise.all([
    Session.find(filter)
      .populate('host participant', 'name username avatar')
      .populate('swapRequest', 'offeredSkill requestedSkill')
      .sort('scheduledAt').skip(skip).limit(parseInt(limit)),
    Session.countDocuments(filter),
  ]);

  sendPaginated(res, sessions, parseInt(page), parseInt(limit), total, 'Sessions fetched.');
});

// GET /api/sessions/:id
exports.getSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id)
    .populate('host participant', 'name username avatar email')
    .populate('swapRequest');
  if (!session) return sendError(res, 404, 'Session not found.');

  const isParticipant = [session.host._id.toString(), session.participant._id.toString()].includes(req.user._id.toString());
  if (!isParticipant) return sendError(res, 403, 'Access denied.');

  sendSuccess(res, 200, 'Session fetched.', { session });
});

// PUT /api/sessions/:id
exports.updateSession = asyncHandler(async (req, res) => {
  const { scheduledAt, duration, mode, meetingLink, notes, status } = req.body;
  const session = await Session.findById(req.params.id);
  if (!session) return sendError(res, 404, 'Session not found.');

  const isParticipant = [session.host.toString(), session.participant.toString()].includes(req.user._id.toString());
  if (!isParticipant) return sendError(res, 403, 'Access denied.');

  if (scheduledAt !== undefined) session.scheduledAt = scheduledAt;
  if (duration !== undefined) session.duration = duration;
  if (mode !== undefined) session.mode = mode;
  if (meetingLink !== undefined) session.meetingLink = meetingLink;
  if (notes !== undefined) session.notes = notes;
  if (status !== undefined) session.status = status;
  if (status === SESSION_STATUS.COMPLETED) session.endedAt = new Date();
  await session.save();

  const populated = await session.populate('host participant', 'name username avatar');
  sendSuccess(res, 200, 'Session updated.', { session: populated });
});

// DELETE /api/sessions/:id
exports.cancelSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) return sendError(res, 404, 'Session not found.');

  const isParticipant = [session.host.toString(), session.participant.toString()].includes(req.user._id.toString());
  if (!isParticipant) return sendError(res, 403, 'Access denied.');

  session.status = SESSION_STATUS.CANCELLED;
  await session.save();
  sendSuccess(res, 200, 'Session cancelled.');
});
