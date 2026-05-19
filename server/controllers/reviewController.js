const Review = require('../models/Review');
const Session = require('../models/Session');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { notifyReview, addXP } = require('../services/notificationService');
const { SESSION_STATUS } = require('../config/constants');

// POST /api/reviews
exports.createReview = asyncHandler(async (req, res) => {
  const { sessionId, rating, text, tags } = req.body;

  const session = await Session.findById(sessionId);
  if (!session) return sendError(res, 404, 'Session not found.');
  if (session.status !== SESSION_STATUS.COMPLETED) return sendError(res, 400, 'Can only review completed sessions.');

  const isHost = session.host.toString() === req.user._id.toString();
  const isParticipant = session.participant.toString() === req.user._id.toString();
  if (!isHost && !isParticipant) return sendError(res, 403, 'You were not part of this session.');

  const revieweeId = isHost ? session.participant : session.host;

  const existing = await Review.findOne({ session: sessionId, reviewer: req.user._id });
  if (existing) return sendError(res, 400, 'You have already reviewed this session.');

  const review = await Review.create({
    session: sessionId,
    reviewer: req.user._id,
    reviewee: revieweeId,
    rating,
    text,
    tags,
    skill: session.skill,
  });

  // Mark session as reviewed by this user
  if (isHost) await Session.findByIdAndUpdate(sessionId, { hostReviewed: true });
  else await Session.findByIdAndUpdate(sessionId, { participantReviewed: true });

  await notifyReview(review);
  await addXP(req.user._id, 'REVIEW_GIVEN');
  await addXP(revieweeId, 'REVIEW_RECEIVED');

  const populated = await review.populate('reviewer reviewee', 'name username avatar');
  sendSuccess(res, 201, 'Review submitted!', { review: populated });
});

// GET /api/reviews/user/:userId
exports.getUserReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [reviews, total] = await Promise.all([
    Review.find({ reviewee: req.params.userId, isPublic: true })
      .populate('reviewer', 'name username avatar')
      .sort('-createdAt').skip(skip).limit(parseInt(limit)),
    Review.countDocuments({ reviewee: req.params.userId, isPublic: true }),
  ]);

  sendPaginated(res, reviews, parseInt(page), parseInt(limit), total, 'Reviews fetched.');
});

// GET /api/reviews/stats/:userId
exports.getReviewStats = asyncHandler(async (req, res) => {
  const stats = await Review.aggregate([
    { $match: { reviewee: require('mongoose').Types.ObjectId.createFromHexString(req.params.userId), isPublic: true } },
    { $group: {
      _id: '$reviewee',
      avgRating: { $avg: '$rating' },
      totalReviews: { $sum: 1 },
      ratingDistribution: { $push: '$rating' },
    }},
  ]);

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (stats.length > 0) {
    stats[0].ratingDistribution.forEach(r => { distribution[r] = (distribution[r] || 0) + 1; });
  }

  sendSuccess(res, 200, 'Stats fetched.', {
    avgRating: stats[0]?.avgRating || 0,
    totalReviews: stats[0]?.totalReviews || 0,
    distribution,
  });
});
