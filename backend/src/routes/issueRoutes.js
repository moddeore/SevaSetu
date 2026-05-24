const express = require('express');
const { createIssue, getIssues, updateIssueStatus, getDashboardStats, getWardPerformance } = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(authorize('user'), createIssue)
  .get(getIssues);

router.get('/stats', getDashboardStats);
router.get('/ward-performance', getWardPerformance);

router.route('/:id')
  .put(authorize('sevasetu_admin', 'ward_admin'), updateIssueStatus);

module.exports = router;
