const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, preferences } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email,
      password: hashedPassword,
      preferences: Array.isArray(preferences) ? preferences : [preferences]
    });

    await user.save();
    res.json({ message: "✅ Registration successful!" });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ message: "❌ Server error during registration." });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Admin check
  if (email === 'joshy.gaurav007@gmail.com' && password === 'gaurav123') {
    let adminUser = await User.findOne({ email });

    if (!adminUser) {
      adminUser = await User.create({
        username: 'Admin',
        email,
        password: await bcrypt.hash(password, 10)
      });
    }

    req.session.user = adminUser;
    return res.json({ message: "Admin login successful", user: adminUser, isAdmin: true });
  }

  // Normal user login
  try {
    const user = await User.findOne({ email });
    if (user && await bcrypt.compare(password, user.password)) {
      req.session.user = user;
      res.json({ message: "Login successful", user });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out successfully" });
  });
});

module.exports = router;