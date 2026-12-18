const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');

const seedData = async () => {
  await connectDB();

  const demoEmail = 'demo@fintrack.app';
  let user = await User.findOne({ email: demoEmail });

  if (user) {
    await Promise.all([
      Category.deleteMany({ user: user._id }),
      Transaction.deleteMany({ user: user._id }),
      Budget.deleteMany({ user: user._id }),
    ]);
  } else {
    user = await User.create({
      name: 'Demo User',
      email: demoEmail,
      password: 'demo1234',
      currency: 'INR',
    });
  }

  const categories = [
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

  await Category.insertMany(categories.map((c) => ({ ...c, user: user._id })));

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const currentMonthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

  const sampleTx = [
    { title: 'Monthly Salary', amount: 65000, type: 'income', category: 'Salary', paymentMethod: 'Bank Transfer', date: new Date(year, month, 1) },
    { title: 'Apartment Rent', amount: 16000, type: 'expense', category: 'Rent & Utilities', paymentMethod: 'Bank Transfer', date: new Date(year, month, 2) },
    { title: 'Grocery Run', amount: 4200, type: 'expense', category: 'Food & Dining', paymentMethod: 'UPI', date: new Date(year, month, 4) },
    { title: 'Metro & Fuel', amount: 2150, type: 'expense', category: 'Transport', paymentMethod: 'UPI', date: new Date(year, month, 6) },
    { title: 'Freelance UI Audit', amount: 12000, type: 'income', category: 'Freelance', paymentMethod: 'Bank Transfer', date: new Date(year, month, 8) },
    { title: 'Electricity & Broadband', amount: 2800, type: 'expense', category: 'Rent & Utilities', paymentMethod: 'UPI', date: new Date(year, month, 9) },
    { title: 'Weekend Dinner', amount: 1850, type: 'expense', category: 'Food & Dining', paymentMethod: 'Card', date: new Date(year, month, 11) },
    { title: 'Running Shoes', amount: 3600, type: 'expense', category: 'Shopping', paymentMethod: 'Card', date: new Date(year, month, 12) },
    { title: 'Movie & Streaming', amount: 1100, type: 'expense', category: 'Entertainment', paymentMethod: 'UPI', date: new Date(year, month, 14) },
    // Previous month entries for trend chart
    { title: 'Monthly Salary', amount: 65000, type: 'income', category: 'Salary', paymentMethod: 'Bank Transfer', date: new Date(year, month - 1, 1) },
    { title: 'Apartment Rent', amount: 16000, type: 'expense', category: 'Rent & Utilities', paymentMethod: 'Bank Transfer', date: new Date(year, month - 1, 2) },
    { title: 'Groceries & Dining', amount: 6800, type: 'expense', category: 'Food & Dining', paymentMethod: 'UPI', date: new Date(year, month - 1, 10) },
    { title: 'Commute Pass', amount: 2400, type: 'expense', category: 'Transport', paymentMethod: 'UPI', date: new Date(year, month - 1, 14) },
    // Two months ago
    { title: 'Monthly Salary', amount: 62000, type: 'income', category: 'Salary', paymentMethod: 'Bank Transfer', date: new Date(year, month - 2, 1) },
    { title: 'Rent & Bills', amount: 18500, type: 'expense', category: 'Rent & Utilities', paymentMethod: 'Bank Transfer', date: new Date(year, month - 2, 3) },
    { title: 'Dining Out', amount: 5400, type: 'expense', category: 'Food & Dining', paymentMethod: 'Card', date: new Date(year, month - 2, 15) },
  ];

  await Transaction.insertMany(sampleTx.map((t) => ({ ...t, user: user._id })));

  const sampleBudgets = [
    { category: 'Food & Dining', limit: 8000, month: currentMonthKey },
    { category: 'Rent & Utilities', limit: 20000, month: currentMonthKey },
    { category: 'Transport', limit: 3500, month: currentMonthKey },
    { category: 'Shopping', limit: 4000, month: currentMonthKey },
    { category: 'Entertainment', limit: 2000, month: currentMonthKey },
  ];

  await Budget.insertMany(sampleBudgets.map((b) => ({ ...b, user: user._id })));

  console.log('Seed complete! Login with demo@fintrack.app / demo1234');
  process.exit(0);
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
