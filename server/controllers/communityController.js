const { Post, Group } = require('../models/Community');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { uploadPostMedia: uploadMedia } = require('../services/cloudinaryService');
const { addXP } = require('../services/notificationService');

// ─── POSTS ───────────────────────────────────────────────────────────────────

// POST /api/posts
exports.createPost = asyncHandler(async (req, res) => {
  const { content, tags, groupId } = req.body;

  let media = [];
  if (req.files?.length) {
    media = await Promise.all(req.files.map(async (file) => {
      const result = await uploadMedia(file.buffer);
      return { url: result.secure_url, publicId: result.public_id, type: 'image' };
    }));
  }

  const post = await Post.create({
    author: req.user._id,
    content,
    tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
    media,
    group: groupId || null,
  });

  const populated = await post.populate('author', 'name username avatar occupation');
  sendSuccess(res, 201, 'Post created!', { post: populated });
});

// GET /api/posts (feed)
exports.getFeed = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, tag, groupId } = req.query;
  const filter = { isPublic: true };
  if (tag) filter.tags = tag.toLowerCase();
  if (groupId) filter.group = groupId;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [posts, total] = await Promise.all([
    Post.find(filter)
      .populate('author', 'name username avatar occupation badges')
      .populate('comments.author', 'name username avatar')
      .sort('-isPinned -createdAt').skip(skip).limit(parseInt(limit)),
    Post.countDocuments(filter),
  ]);

  sendPaginated(res, posts, parseInt(page), parseInt(limit), total, 'Feed fetched.');
});

// GET /api/posts/:id
exports.getPost = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } }, { new: true })
    .populate('author', 'name username avatar occupation')
    .populate('comments.author', 'name username avatar');
  if (!post) return sendError(res, 404, 'Post not found.');
  sendSuccess(res, 200, 'Post fetched.', { post });
});

// PUT /api/posts/:id/like
exports.likePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return sendError(res, 404, 'Post not found.');

  const isLiked = post.likes.includes(req.user._id);
  if (isLiked) {
    post.likes.pull(req.user._id);
  } else {
    post.likes.push(req.user._id);
    if (post.author.toString() !== req.user._id.toString()) {
      await addXP(post.author, 'POST_LIKED');
    }
  }
  await post.save();
  sendSuccess(res, 200, isLiked ? 'Post unliked.' : 'Post liked.', { likes: post.likes.length, liked: !isLiked });
});

// POST /api/posts/:id/comments
exports.addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const post = await Post.findById(req.params.id);
  if (!post) return sendError(res, 404, 'Post not found.');

  post.comments.push({ author: req.user._id, text });
  await post.save();

  const populated = await post.populate('comments.author', 'name username avatar');
  const newComment = populated.comments[populated.comments.length - 1];
  sendSuccess(res, 201, 'Comment added.', { comment: newComment });
});

// DELETE /api/posts/:id
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return sendError(res, 404, 'Post not found.');
  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return sendError(res, 403, 'Access denied.');
  }
  await post.deleteOne();
  sendSuccess(res, 200, 'Post deleted.');
});

// ─── GROUPS ──────────────────────────────────────────────────────────────────

// GET /api/groups
exports.getGroups = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 12 } = req.query;
  const filter = { isPublic: true };
  if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { skill: new RegExp(search, 'i') }];

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [groups, total] = await Promise.all([
    Group.find(filter).sort('-memberCount -createdAt').skip(skip).limit(parseInt(limit)),
    Group.countDocuments(filter),
  ]);
  sendPaginated(res, groups, parseInt(page), parseInt(limit), total, 'Groups fetched.');
});

// POST /api/groups
exports.createGroup = asyncHandler(async (req, res) => {
  const { name, description, skill, category, isPublic } = req.body;
  const group = await Group.create({
    name, description, skill, category, isPublic,
    creator: req.user._id,
    admins: [req.user._id],
    members: [req.user._id],
    memberCount: 1,
  });
  sendSuccess(res, 201, 'Group created!', { group });
});

// POST /api/groups/:id/join
exports.joinGroup = asyncHandler(async (req, res) => {
  const group = await Group.findById(req.params.id);
  if (!group) return sendError(res, 404, 'Group not found.');

  const isMember = group.members.includes(req.user._id);
  if (isMember) {
    group.members.pull(req.user._id);
    group.memberCount = Math.max(0, group.memberCount - 1);
    await group.save();
    return sendSuccess(res, 200, 'Left group.');
  }

  group.members.push(req.user._id);
  group.memberCount += 1;
  await group.save();
  sendSuccess(res, 200, 'Joined group!', { group });
});
