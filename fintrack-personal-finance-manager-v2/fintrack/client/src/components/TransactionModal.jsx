import React, { useEffect, useState } from 'react';
import api from '../services/api';

const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Card', 'Cash', 'Net Banking'];

const TransactionModal = ({ show, onClose, onSaved, editData, categories }) => {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: '',
    paymentMethod: 'UPI',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredCategories = categories.filter((c) => c.type === form.type);

  useEffect(() => {
    if (editData) {
      setForm({
        title: editData.title || '',
        amount: editData.amount || '',
        type: editData.type || 'expense',
        category: editData.category || '',
        paymentMethod: editData.paymentMethod || 'UPI',
        date: editData.date ? new Date(editData.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        notes: editData.notes || '',
      });
    } else {
      const firstExpense = categories.find((c) => c.type === 'expense');
      setForm({
        title: '',
        amount: '',
        type: 'expense',
        category: firstExpense ? firstExpense.name : '',
        paymentMethod: 'UPI',
        date: new Date().toISOString().slice(0, 10),
        notes: '',
      });
    }
    setError('');
  }, [editData, show, categories]);

  if (!show) return null;

  const handleTypeChange = (newType) => {
    const firstMatch = categories.find((c) => c.type === newType);
    setForm((prev) => ({
      ...prev,
      type: newType,
      category: firstMatch ? firstMatch.name : '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (editData?._id) {
        await api.put(`/transactions/${editData._id}`, form);
      } else {
        await api.post('/transactions', form);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ft-modal-backdrop" onClick={onClose}>
      <div className="ft-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center px-4 py-3 border-bottom">
          <h5 className="mb-0 fw-bold">
            {editData ? 'Edit Transaction' : 'New Transaction'}
          </h5>
          <button type="button" className="btn-close" onClick={onClose} />
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <div className="btn-group w-100 mb-3" role="group">
            <button
              type="button"
              className={`btn ${form.type === 'expense' ? 'btn-danger' : 'btn-outline-secondary'}`}
              onClick={() => handleTypeChange('expense')}
            >
              Expense
            </button>
            <button
              type="button"
              className={`btn ${form.type === 'income' ? 'btn-success' : 'btn-outline-secondary'}`}
              onClick={() => handleTypeChange('income')}
            >
              Income
            </button>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Title</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Grocery Shopping, Monthly Salary"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label small fw-semibold">Amount</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="form-control"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold">Date</label>
              <input
                type="date"
                className="form-control"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label small fw-semibold">Category</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              >
                <option value="">Select category</option>
                {filteredCategories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold">Payment Method</label>
              <select
                className="form-select"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Notes (optional)</label>
            <textarea
              className="form-control"
              rows="2"
              placeholder="Add any extra details..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-light" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editData ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
