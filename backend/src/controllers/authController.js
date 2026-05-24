const User = require('../models/User');
const NGO = require('../models/NGO');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

exports.register = async (req, res, next) => {
  try {
    const { name, ward_no, phone, address, plot_no, postal_code, password, role } = req.body;

    // Security: Prevent public registration of sevasetu_admin
    if (role === 'sevasetu_admin') {
      return res.status(403).json({ success: false, error: 'Cannot register as SevaSetu Admin publicly' });
    }

    // Check if user exists
    const userExists = await User.findOne({ phone });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'User with this phone number already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      ward_no,
      phone,
      address,
      plot_no,
      postal_code,
      password,
      role: role || 'user',
      status: 'Pending'
    });

    if (user.role === 'ngo') {
      await NGO.create({
        user_id: user._id,
        name: user.name,
        postal_code: user.postal_code,
        contact: user.phone,
        status: 'Pending'
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        ward_no: user.ward_no,
        postal_code: user.postal_code
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const phone = req.body.phone ? req.body.phone.trim() : '';
    const password = req.body.password;
    console.log(`Login attempt for phone: [${phone}]`);

    if (!phone || !password) {
      return res.status(400).json({ success: false, error: 'Please provide phone and password' });
    }

    const user = await User.findOne({ phone }).select('+password');
    if (!user) {
      console.log(`Login failed: User with phone ${phone} not found`);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check status
    if (user.status === 'Pending') {
      return res.status(403).json({ success: false, error: 'Your account is pending approval from SevaSetu Admin' });
    }
    if (user.status === 'Rejected') {
      return res.status(403).json({ success: false, error: 'Your account registration has been rejected' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log(`Login failed: Password mismatch for user ${phone}`);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        ward_no: user.ward_no,
        postal_code: user.postal_code
      }
    });
  } catch (error) {
    next(error);
  }
};
exports.getPendingUsers = async (req, res, next) => {
  try {
    let users;
    if (req.user.role === 'sevasetu_admin') {
      users = await User.find({ status: 'Pending', role: { $in: ['ngo', 'ward_admin'] } });
    } else if (req.user.role === 'ward_admin') {
      users = await User.find({ status: 'Pending', role: 'user', ward_no: req.user.ward_no });
    } else {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    console.error('getPendingUsers Error:', error);
    next(error);
  }
};

exports.approveUser = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (req.user.role === 'ward_admin') {
      if (targetUser.role !== 'user' || targetUser.ward_no !== req.user.ward_no) {
        return res.status(403).json({ success: false, error: 'Not authorized to approve this user' });
      }
    }

    if (req.user.role === 'sevasetu_admin') {
      if (!['ngo', 'ward_admin'].includes(targetUser.role)) {
         return res.status(403).json({ success: false, error: 'SevaSetu Admin only approves NGOs and Ward Admins' });
      }
    }

    targetUser.status = status;
    await targetUser.save();

    if (targetUser.role === 'ngo') {
      await NGO.findOneAndUpdate({ user_id: targetUser._id }, { status });
    }

    res.status(200).json({ success: true, data: targetUser });
  } catch (error) {
    next(error);
  }
};

exports.getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalWards = await User.distinct('ward_no', { role: { $in: ['user', 'ward_admin'] } });
    const totalNGOs = await User.countDocuments({ role: 'ngo' });
    
    const usersPerWard = await User.aggregate([
      { $match: { role: 'user', status: 'Approved' } },
      { $group: { _id: "$ward_no", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalWards: totalWards.length,
        totalNGOs,
        usersPerWard: usersPerWard.map(w => ({ ward: `Ward ${w._id}`, users: w.count }))
      }
    });
  } catch (error) {
    next(error);
  }
};
