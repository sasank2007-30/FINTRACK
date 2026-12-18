const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

const getBudgets = async (req, res) => {
  try {
    const now = new Date();
    const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const month = req.query.month && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : defaultMonth;

    const [year, mon] = month.split('-').map(Number);
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 0, 23, 59, 59, 999);

    const [budgets, expenses] = await Promise.all([
      Budget.find({ user: req.user._id, month }).sort({ category: 1 }),
      Transaction.find({
        user: req.user._id,
        type: 'expense',
        date: { $gte: start, $lte: end },
      }),
    ]);

    const spentByCategory = {};
    for (const tx of expenses) {
      spentByCategory[tx.category] = (spentByCategory[tx.category] || 0) + tx.amount;
    }

    const enriched = budgets.map((b) => {
      const spent = spentByCategory[b.category] || 0;
      const remaining = b.limit - spent;
      const percentUsed = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
      return {
        _id: b._id,
        category: b.category,
        limit: b.limit,
        month: b.month,
        spent,
        remaining,
        percentUsed,
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load budgets' });
  }
};

const upsertBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;

    if (!category || !limit || !month) {
      return res.status(400).json({ message: 'Category, limit, and month are required' });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category: category.trim(), month },
      { limit: Number(limit) },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json(budget);
  } catch (err) {
    res.status(500).json({ message: 'Could not save budget' });
  }
};

const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    res.json({ message: 'Budget removed' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete budget' });
  }
};

module.exports = { getBudgets, upsertBudget, deleteBudget };
