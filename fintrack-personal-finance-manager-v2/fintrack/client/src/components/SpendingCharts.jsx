import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const PALETTE = [
  '#0f766e',
  '#ea580c',
  '#2563eb',
  '#9333ea',
  '#d97706',
  '#dc2626',
  '#db2777',
  '#16a34a',
];

const SpendingCharts = ({ categoryBreakdown = [], monthlyTrend = [] }) => {
  const doughnutData = {
    labels: categoryBreakdown.map((c) => c.category),
    datasets: [
      {
        data: categoryBreakdown.map((c) => c.amount),
        backgroundColor: categoryBreakdown.map((_, idx) => PALETTE[idx % PALETTE.length]),
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const barData = {
    labels: monthlyTrend.map((m) => m.label),
    datasets: [
      {
        label: 'Income',
        data: monthlyTrend.map((m) => m.income),
        backgroundColor: '#0f766e',
        borderRadius: 6,
      },
      {
        label: 'Expense',
        data: monthlyTrend.map((m) => m.expense),
        backgroundColor: '#f97316',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="row g-3 mb-4">
      <div className="col-lg-7">
        <div className="ft-card h-100">
          <h6 className="fw-bold mb-3">6-Month Income vs Expense</h6>
          <div style={{ height: 270 }}>
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
                scales: {
                  y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="col-lg-5">
        <div className="ft-card h-100">
          <h6 className="fw-bold mb-3">Expense Breakdown</h6>
          {categoryBreakdown.length === 0 ? (
            <div className="text-muted small py-5 text-center">
              No expense entries for this month yet.
            </div>
          ) : (
            <div style={{ height: 270 }}>
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpendingCharts;
