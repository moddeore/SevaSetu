const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const debugUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const phone = '1112223334';
    const users = await User.find({ phone });
    console.log(`Found ${users.length} users with phone ${phone}`);
    users.forEach((u, i) => {
      console.log(`User ${i+1}: ID=${u._id}, Role=${u.role}, Status=${u.status}`);
    });
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

debugUsers();
