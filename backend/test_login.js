const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const testLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    const phone = '1112223334';
    const password = 'admin123';

    console.log(`Searching for user with phone: ${phone}...`);
    const user = await User.findOne({ phone }).select('+password');
    
    if (!user) {
      console.log('❌ ERROR: User not found in database!');
      process.exit(1);
    }

    console.log('✅ User found. Details:', {
      id: user._id,
      name: user.name,
      role: user.role,
      status: user.status
    });

    console.log('Testing password match...');
    const isMatch = await user.matchPassword(password);
    
    if (isMatch) {
      console.log('✅ SUCCESS: Password matches!');
    } else {
      console.log('❌ ERROR: Password DOES NOT match!');
      console.log('Hashed password in DB:', user.password);
    }

    process.exit(0);
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
};

testLogin();
