import React, { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, getCurrentMonthKey } from '../utils/format';

const Budgets = () => {
  const { user } = useAuth();
  const [month, setMonth] = useState(getCurrentMonthKey());
  const [budgets, setBudgets] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [form, setForm] = useState({ category: '', limit: '' });
  const [loading, setLoading] = useState(true);

  const loadBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        api.get(`/budgets?month=${month}`),
        api.get('/categories'),
      ]);
      setBudgets(bRes.data);
      const expCats = cRes.data.filter((c) => c.type === 'expense');
      setExpenseCategories(expCats);
      if (expCats.length > 0 && !form.category) {
        setForm((prev) => ({ ...prev, category: expCats[0].name }));
      }
    } catch (err) {
      console.error('Failed to load budgets', err);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    loadBudgets();
  }, [loadBudgets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category || !form.limit) return;
    await api.post('/budgets', {
      category: form.category,
      limit: Number(form.limit),
      month,
    });
    setForm((prev) => ({ ...prev, limit: '' }));
    loadBudgets();
  };

  const handleDelete = async (id) => {
    await api.delete(`/budgets/${id}`);
    loadBudgets();
  };

  const currency = user?.currency || 'INR';

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Monthly Budgets</h4>
          <p className="text-muted small mb-0">
            Set spending caps by category and monitor live usage.
          </p>
        </div>

        <input
          type="month"
          className="form-control form-control-sm"
          style={{ width: 165 }}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      <div className="ft-card mb-4">
        <h6 className="fw-bold mb-3">Set or Update Category Limit</h6>
        <form onSubmit={handleSubmit} className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label small fw-semibold">Expense Category</label>
            <select
              className="form-select form-select-sm"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            >
              <option value="">Select category</option>
              {expenseCategories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Monthly Limit</label>
            <input
              type="number"
              min="1"
              className="form-control form-control-sm"
              placeholder="e.g. 8000"
              value={form.limit}
              onChange={(e) => setForm({ ...form, limit: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn btn-primary btn-sm w-100">
              Save Budget
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border spinner-border-sm text-success" />
        </div>
      ) : budgets.length === 0 ? (
        <div className="ft-card text-center text-muted small py-4">
          No budgets configured for {month}. Add one above to start tracking.
        </div>
      ) : (
        <div className="row g-3">
          {budgets.map((b) => {
            const barClass =
              b.percentUsed >= 100
                ? 'bg-danger'
                : b.percentUsed >= 80
                ? 'bg-warning'
                : 'bg-success';

            return (
              <div className="col-md-6" key={b._id}>
                <div className="ft-card h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="fw-bold mb-0">{b.category}</h6>
                    <button
                      type="button"
                      className="btn btn-sm btn-light text-danger"
                      onClick={() => handleDelete(b._id)}
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>

                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-muted">
                      Spent: <strong>{formatCurrency(b.spent, currency)}</strong>
                    </span>
                    <span className="text-muted">
                      Limit: <strong>{formatCurrency(b.limit, currency)}</strong>
                    </span>
                  </div>

                  <div className="progress mb-2" style={{ height: 10 }}>
                    <div
                      className={`progress-bar ${barClass}`}
                      style={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                    />
                  </div>

                  <div className="d-flex justify-content-between small">
                    <span className={b.remaining < 0 ? 'text-danger fw-semibold' : 'text-muted'}>
                      {b.remaining < 0
                        ? `Over by ${formatCurrency(Math.abs(b.remaining), currency)}`
                        : `${formatCurrency(b.remaining, currency)} left`}
                    </span>
                    <span className="fw-semibold">{b.percentUsed}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Budgets;
