const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 500, trim: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
}, { _id: true });

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, maxlength: 2000, trim: true },
  media: [{ url: String, publicId: String, type: { type: String, enum: ['image', 'video'] } }],
  tags: [{ type: String, trim: true, lowercase: true }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],
  isPublic: { type: Boolean, default: true },
  isPinned: { type: Boolean, default: false },
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  viewCount: { type: Number, default: 0 },
}, { timestamps: true, toJSON: { virtuals: true } });

postSchema.virtual('likeCount').get(function () { return this.likes?.length || 0; });
postSchema.virtual('commentCount').get(function () { return this.comments?.length || 0; });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ tags: 1 });

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 500 },
  avatar: { url: String, publicId: String },
  cover: { url: String, publicId: String },
  skill: { type: String, trim: true },
  category: { type: String, trim: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublic: { type: Boolean, default: true },
  memberCount: { type: Number, default: 0 },
}, { timestamps: true });

groupSchema.index({ name: 'text', skill: 'text', category: 'text' });

const Post = mongoose.model('Post', postSchema);
const Group = mongoose.model('Group', groupSchema);

module.exports = { Post, Group };
