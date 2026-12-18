import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, getCurrentMonthKey } from '../utils/format';
import SpendingCharts from '../components/SpendingCharts';
import TransactionModal from '../components/TransactionModal';

const Dashboard = () => {
  const { user } = useAuth();
  const [month, setMonth] = useState(getCurrentMonthKey());
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, catRes] = await Promise.all([
        api.get(`/transactions/summary?month=${month}`),
        api.get('/categories'),
      ]);
      setSummary(sumRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error('Failed to load dashboard', err);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const currency = user?.currency || 'INR';

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Financial Overview</h4>
          <p className="text-muted small mb-0">
            Track cash flow, spending distribution, and recent activity.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <input
            type="month"
            className="form-control form-control-sm"
            style={{ width: 160 }}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm px-3"
            onClick={() => setShowModal(true)}
          >
            <i className="bi bi-plus-lg me-1" />
            Add Entry
          </button>
        </div>
      </div>

      {loading || !summary ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <div className="ft-card d-flex justify-content-between align-items-start">
                <div>
                  <div className="kpi-label">Net Balance</div>
                  <div className="kpi-value">
                    {formatCurrency(summary.totalBalance, currency)}
                  </div>
                </div>
                <span className="kpi-icon bg-primary bg-opacity-10 text-primary">
                  <i className="bi bi-bank" />
                </span>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="ft-card d-flex justify-content-between align-items-start">
                <div>
                  <div className="kpi-label">Monthly Income</div>
                  <div className="kpi-value text-success">
                    {formatCurrency(summary.monthlyIncome, currency)}
                  </div>
                </div>
                <span className="kpi-icon bg-success bg-opacity-10 text-success">
                  <i className="bi bi-arrow-down-left" />
                </span>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="ft-card d-flex justify-content-between align-items-start">
                <div>
                  <div className="kpi-label">Monthly Expense</div>
                  <div className="kpi-value text-danger">
                    {formatCurrency(summary.monthlyExpense, currency)}
                  </div>
                </div>
                <span className="kpi-icon bg-danger bg-opacity-10 text-danger">
                  <i className="bi bi-arrow-up-right" />
                </span>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="ft-card d-flex justify-content-between align-items-start">
                <div>
                  <div className="kpi-label">Savings Rate</div>
                  <div className="kpi-value">{summary.savingsRate}%</div>
                </div>
                <span className="kpi-icon bg-warning bg-opacity-10 text-warning">
                  <i className="bi bi-piggy-bank" />
                </span>
              </div>
            </div>
          </div>

          <SpendingCharts
            categoryBreakdown={summary.categoryBreakdown}
            monthlyTrend={summary.monthlyTrend}
          />

          <div className="ft-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">Recent Transactions</h6>
              <Link to="/transactions" className="small text-decoration-none fw-semibold">
                View all
              </Link>
            </div>

            {summary.recentTransactions.length === 0 ? (
              <p className="text-muted small mb-0">
                No transactions yet. Click <strong>Add Entry</strong> to record your first one.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Method</th>
                      <th>Date</th>
                      <th className="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentTransactions.map((tx) => (
                      <tr key={tx._id}>
                        <td className="fw-medium">{tx.title}</td>
                        <td>
                          <span className="badge text-bg-light border">{tx.category}</span>
                        </td>
                        <td className="small text-muted">{tx.paymentMethod}</td>
                        <td className="small text-muted">{formatDate(tx.date)}</td>
                        <td
                          className={`text-end fw-semibold ${
                            tx.type === 'income' ? 'text-success' : 'text-danger'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      <TransactionModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onSaved={loadDashboard}
        categories={categories}
      />
    </div>
  );
};

export default Dashboard;
