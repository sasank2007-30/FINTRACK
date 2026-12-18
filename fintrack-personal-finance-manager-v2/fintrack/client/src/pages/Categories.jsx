import React, { useEffect, useState } from 'react';
import api from '../services/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    type: 'expense',
    color: '#0f766e',
  });
  const [error, setError] = useState('');

  const loadCategories = async () => {
    const res = await api.get('/categories');
    setCategories(res.data);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/categories', form);
      setForm({ name: '', type: form.type, color: '#0f766e' });
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add category');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/categories/${id}`);
    loadCategories();
  };

  const incomeList = categories.filter((c) => c.type === 'income');
  const expenseList = categories.filter((c) => c.type === 'expense');

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Categories</h4>
        <p className="text-muted small mb-0">
          Organize your income sources and expense buckets.
        </p>
      </div>

      <div className="ft-card mb-4">
        <h6 className="fw-bold mb-3">Create Custom Category</h6>
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <form onSubmit={handleSubmit} className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label small fw-semibold">Category Name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Subscriptions, Side Hustle"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Type</label>
            <select
              className="form-select form-select-sm"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Tag Color</label>
            <input
              type="color"
              className="form-control form-control-sm form-control-color w-100"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-primary btn-sm w-100">
              Add
            </button>
          </div>
        </form>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="ft-card h-100">
            <h6 className="fw-bold mb-3 text-danger">Expense Categories</h6>
            <div className="d-flex flex-column gap-2">
              {expenseList.map((cat) => (
                <div
                  key={cat._id}
                  className="d-flex justify-content-between align-items-center p-2 border rounded"
                >
                  <div className="d-flex align-items-center gap-2">
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: cat.color,
                      }}
                    />
                    <span className="fw-medium small">{cat.name}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-light text-danger"
                    onClick={() => handleDelete(cat._id)}
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="ft-card h-100">
            <h6 className="fw-bold mb-3 text-success">Income Categories</h6>
            <div className="d-flex flex-column gap-2">
              {incomeList.map((cat) => (
                <div
                  key={cat._id}
                  className="d-flex justify-content-between align-items-center p-2 border rounded"
                >
                  <div className="d-flex align-items-center gap-2">
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: cat.color,
                      }}
                    />
                    <span className="fw-medium small">{cat.name}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-light text-danger"
                    onClick={() => handleDelete(cat._id)}
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;
