const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for final migration...');

    // 1. Ensure all sevasetu_admin are Approved
    await User.updateMany(
      { role: 'sevasetu_admin' },
      { $set: { status: 'Approved' } }
    );

    // 2. Ensure all existing users are Approved (to prevent lockouts)
    await User.updateMany(
      { status: { $ne: 'Approved' } },
      { $set: { status: 'Approved' } }
    );
    
    console.log('Final migration completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

migrate();
