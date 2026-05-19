const SwapRequest = require('../models/SwapRequest');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { notifySwapRequest, notifyRequestAccepted, addXP } = require('../services/notificationService');
const { sendEmail, emailTemplates } = require('../services/emailService');
const User = require('../models/User');
const { REQUEST_STATUS } = require('../config/constants');

// POST /api/requests
exports.createRequest = asyncHandler(async (req, res) => {
  const { to, offeredSkill, requestedSkill, message, sessionDuration, preferredMode, preferredDates } = req.body;

  if (to === req.user._id.toString()) return sendError(res, 400, 'You cannot send a swap request to yourself.');

  const target = await User.findById(to);
  if (!target) return sendError(res, 404, 'Target user not found.');

  const existing = await SwapRequest.findOne({
    from: req.user._id, to,
    status: { $in: [REQUEST_STATUS.PENDING, REQUEST_STATUS.ACCEPTED] },
  });
  if (existing) return sendError(res, 400, 'You already have an active request with this user.');

  const swapRequest = await SwapRequest.create({
    from: req.user._id, to, offeredSkill, requestedSkill,
    message, sessionDuration, preferredMode, preferredDates,
  });

  await notifySwapRequest(swapRequest);

  try {
    const tmpl = emailTemplates.swapRequest(target.name, req.user.name, offeredSkill, requestedSkill);
    await sendEmail({ to: target.email, ...tmpl });
  } catch { /* non-blocking */ }

  const populated = await swapRequest.populate('from to', 'name username avatar');
  sendSuccess(res, 201, 'Swap request sent!', { request: populated });
});

// GET /api/requests
exports.getRequests = asyncHandler(async (req, res) => {
  const { type = 'incoming', status, page = 1, limit = 10 } = req.query;
  const filter = type === 'incoming' ? { to: req.user._id } : { from: req.user._id };
  if (status) filter.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [requests, total] = await Promise.all([
    SwapRequest.find(filter)
      .populate('from to', 'name username avatar skillsOffered skillsWanted reputation')
      .sort('-createdAt').skip(skip).limit(parseInt(limit)),
    SwapRequest.countDocuments(filter),
  ]);

  sendPaginated(res, requests, parseInt(page), parseInt(limit), total, 'Requests fetched.');
});

// GET /api/requests/:id
exports.getRequest = asyncHandler(async (req, res) => {
  const request = await SwapRequest.findById(req.params.id)
    .populate('from to', 'name username avatar skillsOffered skillsWanted reputation');
  if (!request) return sendError(res, 404, 'Request not found.');

  const isParticipant = [request.from._id.toString(), request.to._id.toString()].includes(req.user._id.toString());
  if (!isParticipant) return sendError(res, 403, 'Access denied.');

  sendSuccess(res, 200, 'Request fetched.', { request });
});

// PUT /api/requests/:id
exports.updateRequest = asyncHandler(async (req, res) => {
  const { status, declineReason } = req.body;
  const request = await SwapRequest.findById(req.params.id);
  if (!request) return sendError(res, 404, 'Request not found.');

  const isTo = request.to.toString() === req.user._id.toString();
  const isFrom = request.from.toString() === req.user._id.toString();

  if (status === REQUEST_STATUS.ACCEPTED && !isTo) return sendError(res, 403, 'Only the recipient can accept requests.');
  if (status === REQUEST_STATUS.DECLINED && !isTo) return sendError(res, 403, 'Only the recipient can decline requests.');
  if (status === REQUEST_STATUS.CANCELLED && !isFrom) return sendError(res, 403, 'Only the sender can cancel requests.');

  if (request.status !== REQUEST_STATUS.PENDING) {
    return sendError(res, 400, `Cannot update a request with status "${request.status}".`);
  }

  request.status = status;
  if (status === REQUEST_STATUS.DECLINED) request.declineReason = declineReason;
  if (status === REQUEST_STATUS.ACCEPTED) request.acceptedAt = new Date();
  await request.save();

  if (status === REQUEST_STATUS.ACCEPTED) {
    await notifyRequestAccepted(request);
  }

  const populated = await request.populate('from to', 'name username avatar');
  sendSuccess(res, 200, `Request ${status}.`, { request: populated });
});

// PUT /api/requests/:id/complete
exports.completeRequest = asyncHandler(async (req, res) => {
  const request = await SwapRequest.findById(req.params.id);
  if (!request) return sendError(res, 404, 'Request not found.');
  if (request.status !== REQUEST_STATUS.ACCEPTED) return sendError(res, 400, 'Request must be accepted before completing.');

  request.status = REQUEST_STATUS.COMPLETED;
  request.completedAt = new Date();
  await request.save();

  await User.findByIdAndUpdate(request.from, { $inc: { totalSwaps: 1 } });
  await User.findByIdAndUpdate(request.to, { $inc: { totalSwaps: 1 } });
  await addXP(request.from, 'SWAP_COMPLETED');
  await addXP(request.to, 'SWAP_COMPLETED');

  sendSuccess(res, 200, 'Swap marked as completed!', { request });
});
