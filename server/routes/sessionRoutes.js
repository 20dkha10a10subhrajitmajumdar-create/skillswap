const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const sessionController = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const createValidation = [
  body('swapRequestId').isMongoId().withMessage('Invalid swap request ID'),
  body('skill').trim().notEmpty().withMessage('Skill is required'),
  body('scheduledAt').isISO8601().withMessage('Invalid date format'),
  body('mode').optional().isIn(['online', 'in-person', 'hybrid']),
];

router.post('/', protect, createValidation, validate, sessionController.createSession);
router.get('/', protect, sessionController.getSessions);
router.get('/:id', protect, sessionController.getSession);
router.put('/:id', protect, sessionController.updateSession);
router.delete('/:id', protect, sessionController.cancelSession);

module.exports = router;
