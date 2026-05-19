const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { findMatches } = require('../services/matchingService');
const APIFeatures = require('../utils/apiFeatures');
const path = require('path');
const fs = require('fs');

// GET /api/users/profile/:id
exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate('followers', 'name username avatar')
    .populate('following', 'name username avatar');
  if (!user || user.isBanned) return sendError(res, 404, 'User not found.');
  sendSuccess(res, 200, 'Profile fetched.', { user: user.toPublicJSON() });
});

// PUT /api/users/update
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'bio', 'location', 'occupation', 'education', 'languages', 'social', 'availability', 'skillsOffered', 'skillsWanted'];
  const updates = {};
  allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  sendSuccess(res, 200, 'Profile updated.', { user: user.toPublicJSON() });
});

// PUT /api/users/avatar
exports.updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 400, 'Please upload an image.');
  const user = await User.findById(req.user._id);
  if (user.avatar?.url?.startsWith('/uploads/')) {
    fs.unlink(path.join(__dirname, '..', user.avatar.url), () => {});
  }
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  const updated = await User.findByIdAndUpdate(req.user._id, { avatar: { url: avatarUrl, publicId: null } }, { new: true });
  sendSuccess(res, 200, 'Avatar updated.', { avatar: updated.avatar });
});

// PUT /api/users/cover
exports.updateCover = asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 400, 'Please upload an image.');
  const user = await User.findById(req.user._id);
  if (user.coverImage?.url?.startsWith('/uploads/')) {
    fs.unlink(path.join(__dirname, '..', user.coverImage.url), () => {});
  }
  const coverUrl = `/uploads/covers/${req.file.filename}`;
  const updated = await User.findByIdAndUpdate(req.user._id, { coverImage: { url: coverUrl, publicId: null } }, { new: true });
  sendSuccess(res, 200, 'Cover image updated.', { coverImage: updated.coverImage });
});

// GET /api/users/matches
exports.getMatches = asyncHandler(async (req, res) => {
  const { limit = 20, maxDistance = 100 } = req.query;
  const matches = await findMatches(req.user._id, { limit: parseInt(limit), maxDistanceKm: parseInt(maxDistance) });
  sendSuccess(res, 200, 'Matches fetched.', { matches });
});

// GET /api/users/search
exports.searchUsers = asyncHandler(async (req, res) => {
  const { q, category, level, mode, teach, learn, page = 1, limit = 12 } = req.query;
  const filter = { _id: { $ne: req.user?._id }, isActive: true, isBanned: false };

  if (q) {
    const regex = new RegExp(q, 'i');
    filter.$or = [
      { name: regex }, { username: regex }, { bio: regex },
      { 'skillsOffered.name': regex }, { 'skillsWanted.name': regex },
      { 'location.city': regex },
    ];
  }
  // teach: find users who WANT to learn what I can teach (skillsWanted matches)
  if (teach) filter['skillsWanted.name'] = new RegExp(teach, 'i');
  // learn: find users who can TEACH what I want to learn (skillsOffered matches)
  if (learn) filter['skillsOffered.name'] = new RegExp(learn, 'i');
  if (level) filter['skillsOffered.level'] = level;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort('-reputation -totalSwaps').skip(skip).limit(parseInt(limit)).select('name username avatar bio location skillsOffered skillsWanted reputation totalSwaps xp badges lastActive'),
    User.countDocuments(filter),
  ]);
  sendPaginated(res, users, parseInt(page), parseInt(limit), total, 'Users fetched.');
});

// POST /api/users/:id/follow
exports.followUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) return sendError(res, 400, 'You cannot follow yourself.');

  const target = await User.findById(id);
  if (!target) return sendError(res, 404, 'User not found.');

  const isFollowing = target.followers.includes(req.user._id);
  if (isFollowing) {
    await User.findByIdAndUpdate(id, { $pull: { followers: req.user._id } });
    await User.findByIdAndUpdate(req.user._id, { $pull: { following: id } });
    return sendSuccess(res, 200, 'Unfollowed successfully.');
  } else {
    await User.findByIdAndUpdate(id, { $push: { followers: req.user._id } });
    await User.findByIdAndUpdate(req.user._id, { $push: { following: id } });
    return sendSuccess(res, 200, 'Followed successfully.');
  }
});

// GET /api/users/leaderboard
exports.getLeaderboard = asyncHandler(async (req, res) => {
  const { metric = 'xp', limit = 50 } = req.query;
  const sortField = metric === 'swaps' ? '-totalSwaps' : metric === 'reputation' ? '-reputation' : '-xp';
  const users = await User.find({ isActive: true, isBanned: false })
    .sort(sortField)
    .limit(parseInt(limit))
    .select('name username avatar xp totalSwaps reputation badges');
  sendSuccess(res, 200, 'Leaderboard fetched.', { users });
});

// DELETE /api/users/me
exports.deleteAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false });
  sendSuccess(res, 200, 'Account deactivated successfully.');
});
