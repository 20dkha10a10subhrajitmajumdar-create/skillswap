const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { Message, Conversation } = require('../models/Message');
const { notifyNewMessage } = require('../services/notificationService');

const onlineUsers = new Map(); // userId → Set of socketIds

const chatSocket = (io) => {
  // Auth middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication error: no token'));
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id).select('name username avatar');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    console.log(`🔌 Socket connected: ${socket.user.name} (${socket.id})`);

    // Track online status
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId).add(socket.id);
    socket.join(`user:${userId}`);
    io.emit('user:online', { userId, isOnline: true });

    // ── JOIN CONVERSATION ────────────────────────────────────────────────────
    socket.on('conversation:join', async ({ conversationId }) => {
      try {
        const conv = await Conversation.findById(conversationId);
        if (!conv) return socket.emit('error', { message: 'Conversation not found' });
        if (!conv.participants.map(String).includes(userId)) {
          return socket.emit('error', { message: 'Access denied' });
        }
        socket.join(`conv:${conversationId}`);
        socket.emit('conversation:joined', { conversationId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // ── SEND MESSAGE ─────────────────────────────────────────────────────────
    socket.on('message:send', async ({ conversationId, text }) => {
      try {
        const conv = await Conversation.findById(conversationId);
        if (!conv || !conv.participants.map(String).includes(userId)) {
          return socket.emit('error', { message: 'Unauthorized' });
        }
        if (!text?.trim()) return socket.emit('error', { message: 'Message cannot be empty' });

        const message = await Message.create({
          conversation: conversationId,
          sender: userId,
          text: text.trim(),
          readBy: [userId],
        });

        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageAt: new Date(),
        });

        const populated = await message.populate('sender', 'name username avatar');

        // Emit to all in the room
        io.to(`conv:${conversationId}`).emit('message:new', { message: populated });

        // Notify offline participants
        await notifyNewMessage(message, conv.participants, userId);

        // Deliver push to online but not in room participants
        conv.participants.forEach(pId => {
          const pid = pId.toString();
          if (pid !== userId && onlineUsers.has(pid)) {
            io.to(`user:${pid}`).emit('conversation:update', {
              conversationId,
              lastMessage: { text: text.trim(), time: message.createdAt },
            });
          }
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // ── TYPING ───────────────────────────────────────────────────────────────
    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:update', {
        userId, userName: socket.user.name, conversationId, isTyping: true,
      });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:update', {
        userId, conversationId, isTyping: false,
      });
    });

    // ── READ RECEIPT ─────────────────────────────────────────────────────────
    socket.on('message:read', async ({ conversationId }) => {
      try {
        await Message.updateMany(
          { conversation: conversationId, sender: { $ne: userId }, readBy: { $ne: userId } },
          { $push: { readBy: userId } }
        );
        socket.to(`conv:${conversationId}`).emit('message:read', { conversationId, readBy: userId });
      } catch { /* ignore */ }
    });

    // ── DISCONNECT ───────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.user.name} (${socket.id})`);
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          io.emit('user:online', { userId, isOnline: false });
          User.findByIdAndUpdate(userId, { lastActive: new Date() }).catch(() => {});
        }
      }
    });
  });

  // Export utility to check if a user is online
  io.isUserOnline = (userId) => onlineUsers.has(userId.toString());
};

module.exports = chatSocket;
