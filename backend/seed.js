const mongoose = require('mongoose');
const dotenv = require('dotenv');
const NGO = require('./src/models/NGO');
const User = require('./src/models/User');
const Issue = require('./src/models/Issue');
const Donation = require('./src/models/Donation');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Create a City Admin if not exists
    const adminPhone = '1112223334';
    let cityAdmin = await User.findOne({ phone: adminPhone });
    if (!cityAdmin) {
      cityAdmin = await User.create({
        name: 'City Super Admin',
        ward_no: 0,
        phone: adminPhone,
        address: 'City Hall, Central Square',
        plot_no: 'CH-01',
        postal_code: '400001',
        password: 'admin123',
        role: 'sevasetu_admin'
      });
      console.log('City Admin created: 1112223334 / admin123');
    }

    // 2. Find existing users
    const citizen = await User.findOne({ role: 'user' });
    
    if (citizen) {
      console.log(`Adding sample data for citizen: ${citizen.name}`);

      // 3. Add Sample Issues (Multiple statuses to show transparency)
      await Issue.create([
        {
          user_id: citizen._id,
          ward_no: citizen.ward_no,
          description: 'Garbage collection vehicle hasn\'t arrived this week in Sector 4.',
          status: 'In Progress',
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        },
        {
          user_id: citizen._id,
          ward_no: citizen.ward_no,
          description: 'Pothole on the main entrance of our society causing traffic.',
          status: 'Resolved',
          created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          resolved_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // Resolved 2 days ago
        }
      ]);
      console.log('Additional sample issues seeded.');

      // 4. Add Sample Donations
      const ngo = await NGO.findOne({ postal_code: citizen.postal_code }) || await NGO.findOne();
      if (ngo) {
        await Donation.create({
          user_id: citizen._id,
          ngo_id: ngo._id,
          food_type: 'Fresh Cooked Meals (Rice & Dal)',
          quantity: 20,
          expiry_date: new Date(Date.now() + 24 * 60 * 60 * 1000),
          created_at: new Date()
        });
        console.log('Additional sample donation seeded.');
      }
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seed();
