require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = 'admin.hunarhub@gmail.com';

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log('This email already exists.');
      return;
    }

    rl.question('Enter Admin Name: ', async (name) => {
      rl.question('Enter Admin Password: ', async (password) => {
        if (!name.trim() || password.length < 8) {
          console.log('Name is required and password must be at least 8 characters.');
          rl.close();
          await mongoose.disconnect();
          return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
          name: name.trim(),
          email,
          password: hashedPassword,
          role: 'admin',
          isVerified: true,
          verificationStatus: 'approved'
        });

        console.log('Admin account created successfully!');

        rl.close();
        await mongoose.disconnect();
      });
    });

  } catch (error) {
    console.log('Error:', error.message);
    rl.close();
    await mongoose.disconnect();
  }
}

createAdmin();