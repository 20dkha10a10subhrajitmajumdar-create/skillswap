const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const requestController = require('../controllers/requestController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const createValidation = [
  body('to').isMongoId().withMessage('Invalid user ID'),
  body('offeredSkill').trim().notEmpty().withMessage('Offered skill is required'),
  body('requestedSkill').trim().notEmpty().withMessage('Requested skill is required'),
  body('sessionDuration').optional().isInt({ min: 15, max: 240 }),
  body('preferredMode').optional().isIn(['online', 'in-person', 'hybrid']),
];

router.post('/', protect, createValidation, validate, requestController.createRequest);
router.get('/', protect, requestController.getRequests);
router.get('/:id', protect, requestController.getRequest);
router.put('/:id', protect, body('status').isIn(['accepted', 'declined', 'cancelled']), validate, requestController.updateRequest);
router.put('/:id/complete', protect, requestController.completeRequest);

module.exports = router;
