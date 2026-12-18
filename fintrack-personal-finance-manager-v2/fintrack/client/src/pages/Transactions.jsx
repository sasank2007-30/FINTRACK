import React, { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';
import TransactionModal from '../components/TransactionModal';

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: 'all',
    month: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.type) params.append('type', filters.type);
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.month) params.append('month', filters.month);

      const [txRes, catRes] = await Promise.all([
        api.get(`/transactions?${params.toString()}`),
        api.get('/categories'),
      ]);
      setTransactions(txRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error('Failed to load transactions', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await api.delete(`/transactions/${id}`);
    loadData();
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) return;
    const header = ['Date', 'Title', 'Type', 'Category', 'Payment Method', 'Amount', 'Notes'];
    const rows = transactions.map((t) => [
      new Date(t.date).toISOString().slice(0, 10),
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.type,
      `"${t.category}"`,
      t.paymentMethod,
      t.amount,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fintrack-transactions.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const currency = user?.currency || 'INR';

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Transactions</h4>
          <p className="text-muted small mb-0">
            Search, filter, edit, and export your complete financial history.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={handleExportCSV}
            disabled={transactions.length === 0}
          >
            <i className="bi bi-download me-1" />
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm px-3"
            onClick={() => {
              setEditItem(null);
              setShowModal(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" />
            New Transaction
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="ft-card mb-4">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search title, category, or notes..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <select
              className="form-select form-select-sm"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <input
              type="month"
              className="form-control form-control-sm"
              value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="ft-card">
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border spinner-border-sm text-success" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center text-muted py-4 small">
            No matching transactions found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Method</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="small text-muted">{formatDate(tx.date)}</td>
                    <td>
                      <div className="fw-medium">{tx.title}</div>
                      {tx.notes && <div className="small text-muted">{tx.notes}</div>}
                    </td>
                    <td>
                      <span className="badge text-bg-light border">{tx.category}</span>
                    </td>
                    <td className="small text-muted">{tx.paymentMethod}</td>
                    <td
                      className={`text-end fw-semibold ${
                        tx.type === 'income' ? 'text-success' : 'text-danger'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-light me-1"
                        onClick={() => {
                          setEditItem(tx);
                          setShowModal(true);
                        }}
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light text-danger"
                        onClick={() => handleDelete(tx._id)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onSaved={loadData}
        editData={editItem}
        categories={categories}
      />
    </div>
  );
};

export default Transactions;
