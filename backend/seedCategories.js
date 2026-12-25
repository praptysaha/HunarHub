
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Category = require('./models/Category');

const defaultCategories = [
  'Handicrafts',
  'Pottery',
  'Clothing',
  'Jewellery',
  'Home Decor',
  'Art & Painting',
  'Other'
];

const seedCategories = async () => {
  try {
    await connectDB();

    for (const name of defaultCategories) {
      await Category.updateOne(
        { name: { $regex: `^${name}$`, $options: 'i' } },
        { $setOnInsert: { name } },
        { upsert: true }
      );
    }

    console.log('Default categories initialized successfully!');

    const categories = await Category.find().sort({ name: 1 });
    console.log('Total categories:', categories.length);

  } catch (error) {
    console.error('Category initialization failed:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedCategories();
