const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  fromCid: {
    type: String,
    required: true,
    index: true,
  },
  toCid: {
    type: String,
    required: true,
    index: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0.01,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model('Transaction', transactionSchema, 'transactions');
