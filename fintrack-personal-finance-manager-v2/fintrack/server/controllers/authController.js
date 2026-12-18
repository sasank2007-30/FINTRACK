const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Category = require('../models/Category');

const DEFAULT_CATEGORIES = [
  { name: 'Salary', type: 'income', color: '#0f766e' },
  { name: 'Freelance', type: 'income', color: '#0284c7' },
  { name: 'Investments', type: 'income', color: '#16a34a' },
  { name: 'Food & Dining', type: 'expense', color: '#ea580c' },
  { name: 'Rent & Utilities', type: 'expense', color: '#dc2626' },
  { name: 'Transport', type: 'expense', color: '#d97706' },
  { name: 'Shopping', type: 'expense', color: '#9333ea' },
  { name: 'Entertainment', type: 'expense', color: '#db2777' },
  { name: 'Health', type: 'expense', color: '#2563eb' },
];

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fintrack_dev_secret', {
    expiresIn: '7d',
  });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, currency } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      currency: currency || 'INR',
    });

    // Seed starter categories for new accounts
    await Category.insertMany(
      DEFAULT_CATEGORIES.map((cat) => ({ ...cat, user: user._id }))
    );

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

const getMe = async (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    currency: req.user.currency,
  });
};

module.exports = { registerUser, loginUser, getMe };
