const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/response');
const { generateAccessToken, generateRefreshToken, generateRandomToken, setTokenCookies, clearTokenCookies } = require('../utils/generateToken');
const { sendEmail, emailTemplates } = require('../services/emailService');
const { addXP, awardBadge } = require('../services/notificationService');

const toSkillObjects = (skills) =>
  (skills || []).map(s => (typeof s === 'string' ? { name: s } : s));

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, username, email, password, skillsOffered, skillsWanted } = req.body;

  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    const field = existingUser.email === email ? 'Email' : 'Username';
    return sendError(res, 400, `${field} is already taken.`);
  }

  const verificationToken = generateRandomToken();
  const user = await User.create({
    name, username, email, password,
    skillsOffered: toSkillObjects(skillsOffered),
    skillsWanted: toSkillObjects(skillsWanted),
    emailVerificationToken: crypto.createHash('sha256').update(verificationToken).digest('hex'),
    emailVerificationExpires: Date.now() + 24 * 60 * 60 * 1000,
  });

  // Send verification email (don't block registration if email fails)
  try {
    const tmpl = emailTemplates.verifyEmail(user.name, verificationToken);
    await sendEmail({ to: user.email, ...tmpl });
  } catch (err) {
    console.error('Email send failed:', err.message);
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);
  await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: refreshToken } });
  setTokenCookies(res, accessToken, refreshToken);

  sendSuccess(res, 201, 'Account created successfully! Please verify your email.', {
    user: user.toPublicJSON(),
    accessToken,
  });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return sendError(res, 400, 'Email and password are required.');

  const user = await User.findOne({ email }).select('+password +refreshTokens');
  if (!user || !user.password) return sendError(res, 401, 'Invalid email or password.');
  if (user.isBanned) return sendError(res, 403, `Account suspended: ${user.banReason || 'Contact support.'}`);

  const isMatch = await user.matchPassword(password);
  if (!isMatch) return sendError(res, 401, 'Invalid email or password.');

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokens = user.refreshTokens.filter(t => {
    try { jwt.verify(t, process.env.JWT_REFRESH_SECRET); return true; } catch { return false; }
  });
  user.refreshTokens.push(refreshToken);
  user.lastActive = new Date();
  await user.save();

  setTokenCookies(res, accessToken, refreshToken);
  sendSuccess(res, 200, 'Login successful.', { user: user.toPublicJSON(), accessToken });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
  if (refreshToken && req.user) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { refreshTokens: refreshToken } });
  }
  clearTokenCookies(res);
  sendSuccess(res, 200, 'Logged out successfully.');
});

// POST /api/auth/refresh
exports.refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  if (!token) return sendError(res, 401, 'No refresh token provided.');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    return sendError(res, 401, 'Invalid or expired refresh token.');
  }

  const user = await User.findById(decoded.id).select('+refreshTokens');
  if (!user || !user.refreshTokens.includes(token)) {
    return sendError(res, 401, 'Refresh token revoked.');
  }

  const newAccessToken = generateAccessToken(user._id, user.role);
  const newRefreshToken = generateRefreshToken(user._id);

  user.refreshTokens = user.refreshTokens.filter(t => t !== token);
  user.refreshTokens.push(newRefreshToken);
  await user.save();

  setTokenCookies(res, newAccessToken, newRefreshToken);
  sendSuccess(res, 200, 'Tokens refreshed.', { accessToken: newAccessToken });
});

// POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  // Always send success to prevent email enumeration
  if (!user) return sendSuccess(res, 200, 'If an account with that email exists, a reset link has been sent.');

  const resetToken = generateRandomToken();
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save({ validateBeforeSave: false });

  try {
    const tmpl = emailTemplates.resetPassword(user.name, resetToken);
    await sendEmail({ to: user.email, ...tmpl });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return sendError(res, 500, 'Failed to send reset email. Please try again.');
  }

  sendSuccess(res, 200, 'Password reset link has been sent to your email.');
});

// PUT /api/auth/reset-password/:token
exports.resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) return sendError(res, 400, 'Password reset token is invalid or has expired.');

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokens = [];
  await user.save();

  clearTokenCookies(res);
  sendSuccess(res, 200, 'Password reset successfully. Please log in with your new password.');
});

// GET /api/auth/verify-email/:token
exports.verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) return sendError(res, 400, 'Email verification link is invalid or has expired.');

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  sendSuccess(res, 200, 'Email verified successfully! You can now fully use SkillSwap.');
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  sendSuccess(res, 200, 'User fetched.', { user: user.toPublicJSON() });
});
