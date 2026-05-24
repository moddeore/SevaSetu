const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const cleanup = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for final role cleanup...');

    // 1. Convert any remaining 'admin' to 'ward_admin' (as a fallback) or delete them
    // Actually, just delete them if they are not needed, or convert to sevasetu_admin if they are the master.
    // For safety, let's just ensure the master is sevasetu_admin and approved.
    const master = await User.findOneAndUpdate(
      { phone: '1112223334' },
      { role: 'sevasetu_admin', status: 'Approved' },
      { new: true }
    );
    
    if (master) {
      console.log('Master SevaSetu Admin confirmed:', master.phone);
    }

    // 2. Remove any generic 'admin' roles (convert to user or ward_admin)
    const result = await User.updateMany(
      { role: 'admin' },
      { role: 'user' }
    );
    console.log(`Cleaned up ${result.modifiedCount} generic admin accounts.`);

    process.exit(0);
  } catch (error) {
    console.error('Cleanup error:', error);
    process.exit(1);
  }
};

cleanup();
