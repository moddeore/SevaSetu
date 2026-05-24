const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for Admin Reset...');

    const adminPhone = '1112223334';
    let user = await User.findOne({ phone: adminPhone });
    
    if (user) {
      console.log('Admin found. Resetting password to admin123...');
      user.password = 'admin123';
      user.role = 'sevasetu_admin';
      user.status = 'Approved';
      await user.save(); // This will trigger the pre('save') hook for hashing
      console.log('Admin password reset and hashed successfully.');
    } else {
      console.log('Admin not found. Creating new admin...');
      await User.create({
        name: 'SevaSetu Master Admin',
        ward_no: 0,
        phone: adminPhone,
        address: 'SevaSetu Headquarters',
        plot_no: 'HQ-01',
        postal_code: '425412',
        password: 'admin123',
        role: 'sevasetu_admin',
        status: 'Approved'
      });
      console.log('New Admin created: 1112223334 / admin123');
    }

    process.exit(0);
  } catch (error) {
    console.error('Reset error:', error);
    process.exit(1);
  }
};

resetAdmin();
