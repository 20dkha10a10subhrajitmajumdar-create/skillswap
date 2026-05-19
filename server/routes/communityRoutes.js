const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const communityController = require('../controllers/communityController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadPostMedia } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

// Posts
router.post('/posts', protect, uploadLimiter, uploadPostMedia, body('content').trim().isLength({ min: 1, max: 2000 }), validate, communityController.createPost);
router.get('/posts', optionalAuth, communityController.getFeed);
router.get('/posts/:id', optionalAuth, communityController.getPost);
router.put('/posts/:id/like', protect, communityController.likePost);
router.post('/posts/:id/comments', protect, body('text').trim().isLength({ min: 1, max: 500 }), validate, communityController.addComment);
router.delete('/posts/:id', protect, communityController.deletePost);

// Groups
router.get('/groups', optionalAuth, communityController.getGroups);
router.post('/groups', protect, body('name').trim().isLength({ min: 3, max: 100 }), validate, communityController.createGroup);
router.post('/groups/:id/join', protect, communityController.joinGroup);

module.exports = router;
