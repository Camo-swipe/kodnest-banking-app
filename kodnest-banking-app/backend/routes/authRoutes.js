const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();
const DEFAULT_BALANCE = 1000;

router.post('/signup', async (req, res) => {
  try {
    const { cid, cname, email, password } = req.body;
    if (!cid || !cname || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    const existing = await User.findOne({ cid });
    if (existing) return res.status(409).json({ message: 'Customer ID already exists.' });

    const cpwd = await bcrypt.hash(password, 10);
    await User.create({ cid, cname, cpwd, email, balance: DEFAULT_BALANCE });
    return res.status(201).json({ message: 'Signup successful. Please login.' });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { cid, password } = req.body;
    if (!cid || !password) {
      return res.status(400).json({ message: 'Customer ID and password are required.' });
    }
    const user = await User.findOne({ cid });
    if (!user) return res.status(401).json({ message: 'Invalid credentials.' });
    const ok = await bcrypt.compare(password, user.cpwd);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials.' });

    req.session.user = { cid: user.cid, cname: user.cname, email: user.email };
    return res.json({ message: 'Login successful.' });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not authenticated.' });
  return res.json({ user: req.session.user });
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Could not log out.' });
    res.clearCookie('kodnest_session');
    return res.json({ message: 'Logged out successfully.' });
  });
});

module.exports = router;
