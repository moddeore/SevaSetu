const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ngo_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', required: true },
  food_type: { type: String, required: true },
  quantity: { type: Number, required: true },
  expiry_date: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Completed', 'Rejected'], default: 'Pending' },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donation', DonationSchema);
