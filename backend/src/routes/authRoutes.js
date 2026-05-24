const express = require('express');
const { register, login, getPendingUsers, approveUser, getAdminStats } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/pending', protect, authorize('sevasetu_admin', 'ward_admin'), getPendingUsers);
router.put('/approve/:id', protect, authorize('sevasetu_admin', 'ward_admin'), approveUser);
router.get('/admin-stats', protect, authorize('sevasetu_admin'), getAdminStats);

module.exports = router;
