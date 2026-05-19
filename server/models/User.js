const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { BCRYPT_ROUNDS, ROLES } = require('../config/constants');

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'expert'], default: 'intermediate' },
  category: { type: String, trim: true },
}, { _id: false });

const socialSchema = new mongoose.Schema({
  linkedin: String,
  github: String,
  twitter: String,
  website: String,
}, { _id: false });

const availabilitySchema = new mongoose.Schema({
  days: [{ type: String, enum: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] }],
  timeSlots: [String],
  timezone: { type: String, default: 'Asia/Kolkata' },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  username: {
    type: String, required: true, unique: true, trim: true,
    lowercase: true, minlength: 3, maxlength: 30,
    match: [/^[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores'],
  },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, minlength: 8, select: false },
  googleId: { type: String, unique: true, sparse: true },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },

  avatar: { url: String, publicId: String },
  coverImage: { url: String, publicId: String },
  bio: { type: String, maxlength: 500, default: '' },
  location: {
    city: String,
    country: String,
    coordinates: { type: [Number], index: '2dsphere' }, // [lng, lat]
  },
  occupation: { type: String, maxlength: 100 },
  education: { type: String, maxlength: 200 },
  languages: [String],
  social: socialSchema,
  availability: availabilitySchema,

  skillsOffered: [skillSchema],
  skillsWanted: [skillSchema],

  reputation: { type: Number, default: 0, min: 0, max: 5 },
  totalSwaps: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  badges: [{ type: String }],
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },

  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  isVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String, select: false },
  emailVerificationExpires: { type: Date, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  refreshTokens: [{ type: String, select: false }],

  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  banReason: String,
  reportCount: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

userSchema.virtual('followerCount').get(function () { return this.followers?.length || 0; });
userSchema.virtual('followingCount').get(function () { return this.following?.length || 0; });

userSchema.index({ 'location.coordinates': '2dsphere' });
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ 'skillsOffered.name': 'text', 'skillsWanted.name': 'text', name: 'text', bio: 'text' });

userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  delete obj.emailVerificationToken;
  delete obj.emailVerificationExpires;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.googleId;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
