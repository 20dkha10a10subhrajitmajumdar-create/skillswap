const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

// All admin routes require auth + admin role
router.use(protect, authorize(ROLES.ADMIN));

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/ban', adminController.banUser);
router.put('/users/:id/unban', adminController.unbanUser);
router.put('/users/:id/role', adminController.changeRole);
router.get('/reports', adminController.getReports);
router.put('/reports/:id', adminController.resolveReport);
router.delete('/posts/:id', adminController.deletePost);

module.exports = router;
