const User = require('../models/User');
const SwapRequest = require('../models/SwapRequest');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Report = require('../models/Report');
const { Post } = require('../models/Community');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

// GET /api/admin/stats
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers, activeUsers, bannedUsers,
    totalRequests, completedSwaps,
    totalSessions, totalReviews,
    totalPosts, pendingReports,
    avgRatingResult,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true, isBanned: false }),
    User.countDocuments({ isBanned: true }),
    SwapRequest.countDocuments(),
    SwapRequest.countDocuments({ status: 'completed' }),
    Session.countDocuments(),
    Review.countDocuments(),
    Post.countDocuments(),
    Report.countDocuments({ status: 'pending' }),
    Review.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]),
  ]);

  // User growth per month (last 12)
  const now = new Date();
  const userGrowth = await User.aggregate([
    { $match: { createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) } } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Top skills
  const topSkills = await User.aggregate([
    { $unwind: '$skillsOffered' },
    { $group: { _id: '$skillsOffered.name', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { name: '$_id', count: 1, _id: 0 } },
  ]);

  sendSuccess(res, 200, 'Admin stats fetched.', {
    totalUsers, activeUsers, bannedUsers,
    totalRequests, completedSwaps,
    totalSessions, totalReviews, totalPosts,
    pendingReports,
    avgRating: Math.round((avgRatingResult[0]?.avg || 0) * 10) / 10,
    userGrowth,
    topSkills,
  });
});

// GET /api/admin/users
exports.getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, status, role } = req.query;
  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { username: regex }, { email: regex }];
  }
  if (status === 'banned') filter.isBanned = true;
  if (status === 'inactive') filter.isActive = false;
  if (role) filter.role = role;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(parseInt(limit))
      .select('name username email avatar role reputation totalSwaps xp isActive isBanned createdAt lastActive'),
    User.countDocuments(filter),
  ]);
  sendPaginated(res, users, parseInt(page), parseInt(limit), total, 'Users fetched.');
});

// PUT /api/admin/users/:id/ban
exports.banUser = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (req.params.id === req.user._id.toString()) return sendError(res, 400, 'You cannot ban yourself.');

  const user = await User.findByIdAndUpdate(req.params.id, { isBanned: true, banReason: reason }, { new: true });
  if (!user) return sendError(res, 404, 'User not found.');
  sendSuccess(res, 200, 'User banned.', { user: { id: user._id, name: user.name, isBanned: true } });
});

// PUT /api/admin/users/:id/unban
exports.unbanUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBanned: false, banReason: null }, { new: true });
  if (!user) return sendError(res, 404, 'User not found.');
  sendSuccess(res, 200, 'User unbanned.', { user: { id: user._id, name: user.name, isBanned: false } });
});

// PUT /api/admin/users/:id/role
exports.changeRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return sendError(res, 404, 'User not found.');
  sendSuccess(res, 200, 'Role updated.', { user: { id: user._id, name: user.name, role } });
});

// GET /api/admin/reports
exports.getReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, severity } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reporter reported', 'name username avatar')
      .sort('-createdAt').skip(skip).limit(parseInt(limit)),
    Report.countDocuments(filter),
  ]);
  sendPaginated(res, reports, parseInt(page), parseInt(limit), total, 'Reports fetched.');
});

// PUT /api/admin/reports/:id
exports.resolveReport = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const report = await Report.findByIdAndUpdate(req.params.id, {
    status, adminNote, resolvedBy: req.user._id, resolvedAt: new Date(),
  }, { new: true });
  if (!report) return sendError(res, 404, 'Report not found.');
  sendSuccess(res, 200, 'Report resolved.', { report });
});

// DELETE /api/admin/posts/:id
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) return sendError(res, 404, 'Post not found.');
  sendSuccess(res, 200, 'Post removed.');
});
