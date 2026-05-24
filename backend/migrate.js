const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for migration...');

    // 1. Rename 'admin' role to 'sevasetu_admin'
    const adminUpdate = await User.updateMany(
      { role: 'admin' },
      { $set: { role: 'sevasetu_admin', status: 'Approved' } }
    );
    console.log(`Updated ${adminUpdate.modifiedCount} admin accounts to sevasetu_admin.`);

    // 2. Set all existing users to 'Approved'
    const userUpdate = await User.updateMany(
      { status: { $exists: false } },
      { $set: { status: 'Approved' } }
    );
    // Also update any that were pending but should be approved (like the ones already created)
    const pendingUpdate = await User.updateMany(
      { status: 'Pending' },
      { $set: { status: 'Approved' } }
    );
    
    console.log(`Approved ${userUpdate.modifiedCount + pendingUpdate.modifiedCount} existing users.`);

    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

migrate();
