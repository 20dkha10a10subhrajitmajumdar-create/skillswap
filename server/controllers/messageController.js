const { Message, Conversation } = require('../models/Message');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { uploadChatFile } = require('../services/cloudinaryService');
const { notifyNewMessage } = require('../services/notificationService');

// GET /api/conversations
exports.getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id, isActive: true })
    .populate('participants', 'name username avatar lastActive')
    .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'name' } })
    .sort('-lastMessageAt');

  const enriched = await Promise.all(conversations.map(async (conv) => {
    const unreadCount = await Message.countDocuments({
      conversation: conv._id,
      sender: { $ne: req.user._id },
      readBy: { $ne: req.user._id },
      isDeleted: false,
    });
    const other = conv.participants.find(p => p._id.toString() !== req.user._id.toString());
    return { ...conv.toObject(), unreadCount, otherParticipant: other };
  }));

  sendSuccess(res, 200, 'Conversations fetched.', { conversations: enriched });
});

// POST /api/conversations
exports.createOrGetConversation = asyncHandler(async (req, res) => {
  const { participantId } = req.body;
  if (!participantId) return sendError(res, 400, 'Participant ID is required.');
  if (participantId === req.user._id.toString()) return sendError(res, 400, 'Cannot message yourself.');

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, participantId], $size: 2 },
  }).populate('participants', 'name username avatar');

  if (!conversation) {
    conversation = await Conversation.create({ participants: [req.user._id, participantId] });
    conversation = await conversation.populate('participants', 'name username avatar');
  }

  sendSuccess(res, 200, 'Conversation ready.', { conversation });
});

// GET /api/conversations/:conversationId/messages
exports.getMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) return sendError(res, 404, 'Conversation not found.');
  if (!conversation.participants.map(String).includes(req.user._id.toString())) {
    return sendError(res, 403, 'Access denied.');
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [messages, total] = await Promise.all([
    Message.find({ conversation: conversationId, isDeleted: false })
      .populate('sender', 'name username avatar')
      .sort('-createdAt').skip(skip).limit(parseInt(limit)),
    Message.countDocuments({ conversation: conversationId, isDeleted: false }),
  ]);

  // Mark messages as read
  await Message.updateMany(
    { conversation: conversationId, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } },
    { $push: { readBy: req.user._id } }
  );

  sendPaginated(res, messages.reverse(), parseInt(page), parseInt(limit), total, 'Messages fetched.');
});

// POST /api/conversations/:conversationId/messages
exports.sendMessage = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const { text } = req.body;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) return sendError(res, 404, 'Conversation not found.');
  if (!conversation.participants.map(String).includes(req.user._id.toString())) {
    return sendError(res, 403, 'Access denied.');
  }
  if (!text && !req.file) return sendError(res, 400, 'Message must have text or a file.');

  let media;
  if (req.file) {
    const result = await uploadChatFile(req.file.buffer, req.file.originalname);
    media = { url: result.secure_url, publicId: result.public_id, type: 'file', name: req.file.originalname, size: req.file.size };
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: req.user._id,
    text: text?.trim(),
    media,
    readBy: [req.user._id],
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
    lastMessageAt: new Date(),
  });

  const populated = await message.populate('sender', 'name username avatar');
  await notifyNewMessage(message, conversation.participants, req.user._id);

  sendSuccess(res, 201, 'Message sent.', { message: populated });
});

// DELETE /api/messages/:messageId
exports.deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.messageId);
  if (!message) return sendError(res, 404, 'Message not found.');
  if (message.sender.toString() !== req.user._id.toString()) return sendError(res, 403, 'You can only delete your own messages.');

  message.isDeleted = true;
  message.text = null;
  message.media = null;
  message.deletedAt = new Date();
  await message.save();

  sendSuccess(res, 200, 'Message deleted.');
});
