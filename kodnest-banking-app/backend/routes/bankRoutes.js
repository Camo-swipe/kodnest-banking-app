const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Token = require('../models/Token');
const Transaction = require('../models/Transaction');
const generateSecureToken = require('../utils/tokenGenerator');

const router = express.Router();

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Not authenticated. Please login.' });
  }
  next();
}

function ensureDb(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not ready. Try again.' });
  }
  next();
}

router.use(ensureDb);

router.post('/generate-token', requireAuth, async (req, res) => {
  try {
    const cid = req.session.user.cid;
    const tokenString = generateSecureToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 60 * 1000);

    const tokenDoc = new Token({
      token: tokenString,
      cid,
      tokenDetails: 'Balance check request',
      createdAt: now,
      expiresAt,
    });
    await tokenDoc.save();

    return res.json({
      message: 'Token generated successfully.',
      token: tokenString,
      expiresAt,
    });
  } catch (error) {
    console.error('Generate token error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

router.post('/validate-token', requireAuth, async (req, res) => {
  try {
    const { token } = req.body;
    const cid = req.session.user.cid;
    if (!token) {
      return res.status(400).json({ message: 'Token is required.' });
    }

    const tokenDoc = await Token.findOne({ token, cid });
    if (!tokenDoc) {
      return res.status(400).json({ message: 'Invalid token.' });
    }

    const now = new Date();
    if (now > tokenDoc.expiresAt) {
      await Token.deleteOne({ _id: tokenDoc._id });
      return res.status(400).json({ message: 'Token has expired.' });
    }

    const user = await User.findOne({ cid });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ message: 'Token valid.', balance: user.balance });
  } catch (error) {
    console.error('Validate token error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

router.post('/send-money', requireAuth, async (req, res) => {
  try {
    const senderCid = req.session.user.cid;
    const { receiverCid, amount } = req.body;

    const amountNumber = Number(amount);
    if (!receiverCid || Number.isNaN(amountNumber) || amountNumber <= 0) {
      return res.status(400).json({ message: 'Valid receiver and positive amount are required.' });
    }
    if (receiverCid === senderCid) {
      return res.status(400).json({ message: 'Cannot send money to the same account.' });
    }

    const sender = await User.findOneAndUpdate(
      { cid: senderCid, balance: { $gte: amountNumber } },
      { $inc: { balance: -amountNumber } },
      { new: true }
    );
    if (!sender) {
      return res.status(400).json({ message: 'Insufficient balance.' });
    }

    const receiver = await User.findOneAndUpdate(
      { cid: receiverCid },
      { $inc: { balance: amountNumber } },
      { new: true }
    );
    if (!receiver) {
      await User.findOneAndUpdate(
        { cid: senderCid },
        { $inc: { balance: amountNumber } }
      );
      return res.status(404).json({ message: 'Receiver not found.' });
    }

    await Transaction.create({
      fromCid: senderCid,
      toCid: receiverCid,
      amount: amountNumber,
    });

    return res.json({
      message: 'Transfer successful.',
      senderBalance: sender.balance,
    });
  } catch (error) {
    console.error('Send money error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

router.get('/transactions', requireAuth, async (req, res) => {
  try {
    const cid = req.session.user.cid;
    const list = await Transaction.find({
      $or: [{ fromCid: cid }, { toCid: cid }],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({ transactions: list });
  } catch (error) {
    console.error('Transactions list error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
