const Transaction = require('../models/Transaction');

const getMonthRange = (monthStr) => {
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { start, end };
};

const getTransactions = async (req, res) => {
  try {
    const { type, category, search, month } = req.query;
    const filter = { user: req.user._id };

    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const { start, end } = getMonthRange(month);
      filter.date = { $gte: start, $lte: end };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { category: regex }, { notes: regex }];
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load transactions' });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, paymentMethod, date, notes } = req.body;

    if (!title || !amount || !type || !category) {
      return res.status(400).json({ message: 'Title, amount, type, and category are required' });
    }

    const tx = await Transaction.create({
      user: req.user._id,
      title,
      amount: Number(amount),
      type,
      category,
      paymentMethod: paymentMethod || 'UPI',
      date: date ? new Date(date) : new Date(),
      notes: notes || '',
    });

    res.status(201).json(tx);
  } catch (err) {
    res.status(500).json({ message: 'Could not save transaction', error: err.message });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, paymentMethod, date, notes } = req.body;

    const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!tx) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    tx.title = title ?? tx.title;
    tx.amount = amount !== undefined ? Number(amount) : tx.amount;
    tx.type = type ?? tx.type;
    tx.category = category ?? tx.category;
    tx.paymentMethod = paymentMethod ?? tx.paymentMethod;
    tx.date = date ? new Date(date) : tx.date;
    tx.notes = notes !== undefined ? notes : tx.notes;

    const updated = await tx.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Could not update transaction' });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!tx) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete transaction' });
  }
};

const getSummary = async (req, res) => {
  try {
    const now = new Date();
    const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const selectedMonth = req.query.month && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : defaultMonth;

    const allTx = await Transaction.find({ user: req.user._id }).sort({ date: -1 });

    let totalIncome = 0;
    let totalExpense = 0;
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    const categoryTotals = {};

    const { start: mStart, end: mEnd } = getMonthRange(selectedMonth);

    // Prepare last 6 months buckets ending at selectedMonth
    const [selYear, selMonth] = selectedMonth.split('-').map(Number);
    const trendMap = {};
    const trendOrder = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(selYear, selMonth - 1 - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      trendMap[key] = { month: key, label, income: 0, expense: 0 };
      trendOrder.push(key);
    }

    for (const tx of allTx) {
      const txDate = new Date(tx.date);

      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
      }

      if (txDate >= mStart && txDate <= mEnd) {
        if (tx.type === 'income') {
          monthlyIncome += tx.amount;
        } else {
          monthlyExpense += tx.amount;
          categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
        }
      }

      const key = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
      if (trendMap[key]) {
        trendMap[key][tx.type] += tx.amount;
      }
    }

    const categoryBreakdown = Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    const savingsRate =
      monthlyIncome > 0
        ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
        : 0;

    res.json({
      selectedMonth,
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      monthlyIncome,
      monthlyExpense,
      savingsRate,
      categoryBreakdown,
      monthlyTrend: trendOrder.map((k) => trendMap[k]),
      recentTransactions: allTx.slice(0, 6),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate dashboard summary' });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
