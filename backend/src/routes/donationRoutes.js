const express = require('express');
const { createDonation, getDonations, updateDonationStatus } = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createDonation)
  .get(getDonations);

router.route('/:id/status')
  .put(updateDonationStatus);

module.exports = router;
