const Donation = require('../models/Donation');
const NGO = require('../models/NGO');

exports.createDonation = async (req, res, next) => {
  try {
    req.body.user_id = req.user.id;

    const donation = await Donation.create(req.body);

    res.status(201).json({ success: true, data: donation });
  } catch (error) {
    next(error);
  }
};

exports.getDonations = async (req, res, next) => {
  try {
    let query = Donation.find();
    if (req.user && req.user.role === 'ngo') {
      const ngo = await NGO.findOne({ user_id: req.user.id });
      if (ngo) {
        query = query.where({ ngo_id: ngo._id });
      } else {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
    } else if (req.user && req.user.role === 'user') {
      query = query.where({ user_id: req.user.id });
    }

    const donations = await query
      .populate('user_id', 'name phone')
      .populate('ngo_id', 'name contact')
      .sort('-created_at');

    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (error) {
    next(error);
  }
};

exports.updateDonationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Accepted', 'Completed', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    let donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, error: 'Donation not found' });
    }

    if (req.user && req.user.role === 'ngo') {
      const ngo = await NGO.findOne({ user_id: req.user.id });
      if (!ngo || donation.ngo_id.toString() !== ngo._id.toString()) {
        return res.status(403).json({ success: false, error: 'Not authorized to update this donation' });
      }
    }

    donation.status = status;
    await donation.save();

    res.status(200).json({ success: true, data: donation });
  } catch (error) {
    next(error);
  }
};
