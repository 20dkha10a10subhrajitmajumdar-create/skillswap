const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadAvatar, uploadCover } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.get('/search', optionalAuth, userController.searchUsers);
router.get('/matches', protect, userController.getMatches);
router.get('/leaderboard', userController.getLeaderboard);
router.get('/profile/:id', optionalAuth, userController.getProfile);

router.put('/update', protect, userController.updateProfile);
router.put('/avatar', protect, uploadLimiter, uploadAvatar, userController.updateAvatar);
router.put('/cover', protect, uploadLimiter, uploadCover, userController.updateCover);
router.post('/:id/follow', protect, userController.followUser);
router.delete('/me', protect, userController.deleteAccount);

module.exports = router;
