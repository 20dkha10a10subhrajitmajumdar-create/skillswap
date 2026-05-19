const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const { uploadChatMedia } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.get('/conversations', protect, messageController.getConversations);
router.post('/conversations', protect, messageController.createOrGetConversation);
router.get('/conversations/:conversationId/messages', protect, messageController.getMessages);
router.post('/conversations/:conversationId/messages', protect, uploadLimiter, uploadChatMedia, messageController.sendMessage);
router.delete('/messages/:messageId', protect, messageController.deleteMessage);

module.exports = router;
