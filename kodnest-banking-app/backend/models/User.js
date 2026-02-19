const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  cid: { type: String, required: true, unique: true, index: true },
  cname: { type: String, required: true },
  cpwd: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  balance: { type: Number, required: true, min: 0 },
});

module.exports = mongoose.model('User', userSchema, 'bank_users');
