const mongoose = require('mongoose');

// Must include database name so data goes to kodnest_banking_db (visible in MongoDB Compass)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/kodnest_banking_db';

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected to database:', mongoose.connection.db.databaseName);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
