const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/', protect, [
  body('sessionId').isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('text').optional().isLength({ max: 1000 }),
], validate, reviewController.createReview);

router.get('/user/:userId', reviewController.getUserReviews);
router.get('/stats/:userId', reviewController.getReviewStats);

module.exports = router;
