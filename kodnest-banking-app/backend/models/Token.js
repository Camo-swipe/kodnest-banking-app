const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
  },
  cid: {
    type: String,
    required: true,
    index: true,
  },
  tokenDetails: {
    type: String,
    default: 'Balance check request',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: true,
  },
});

// TTL index: MongoDB automatically deletes documents when expiresAt has passed.
// Documents remain visible in Compass until they expire (60 seconds after creation).
tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Token', tokenSchema, 'balance_tokens');
