const express = require('express');
const { getNGOs, createNGO, deleteNGO } = require('../controllers/ngoController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getNGOs)
  .post(protect, authorize('sevasetu_admin'), createNGO); // Only admins should add NGOs

router.route('/:id')
  .delete(protect, authorize('sevasetu_admin'), deleteNGO);

module.exports = router;
