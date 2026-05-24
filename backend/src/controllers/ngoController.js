const NGO = require('../models/NGO');

exports.getNGOs = async (req, res, next) => {
  try {
    let query;

    if (req.query.postal_code) {
      query = NGO.find({ postal_code: req.query.postal_code, status: 'Approved' });
    } else {
      query = NGO.find();
    }

    const ngos = await query;

    res.status(200).json({ success: true, count: ngos.length, data: ngos });
  } catch (error) {
    next(error);
  }
};

exports.createNGO = async (req, res, next) => {
  try {
    const ngoData = { ...req.body, status: 'Approved' };
    const ngo = await NGO.create(ngoData);
    res.status(201).json({ success: true, data: ngo });
  } catch (error) {
    next(error);
  }
};

exports.deleteNGO = async (req, res, next) => {
  try {
    const ngo = await NGO.findByIdAndDelete(req.params.id);
    if (!ngo) {
      return res.status(404).json({ success: false, error: 'NGO not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
