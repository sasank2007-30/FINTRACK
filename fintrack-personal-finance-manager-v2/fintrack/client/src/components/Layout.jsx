import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/transactions', label: 'Transactions', icon: 'bi-arrow-left-right' },
  { to: '/budgets', label: 'Budgets', icon: 'bi-pie-chart-fill' },
  { to: '/categories', label: 'Categories', icon: 'bi-tags-fill' },
];

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="sidebar-brand">
          <span className="brand-mark">
            <i className="bi bi-wallet2" />
          </span>
          FinTrack
        </NavLink>

        <nav className="flex-grow-1">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-item-link ${isActive ? 'active' : ''}`
              }
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-3 border-top border-secondary border-opacity-25">
          <div className="small text-secondary px-2 mb-2 text-truncate">
            Signed in as <strong className="text-white">{user?.name}</strong>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline-light btn-sm w-100"
          >
            <i className="bi bi-box-arrow-right me-2" />
            Log Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="d-flex align-items-center gap-2 d-lg-none">
            <span className="brand-mark" style={{ width: 28, height: 28, fontSize: '0.9rem' }}>
              <i className="bi bi-wallet2" />
            </span>
            <span className="fw-bold">FinTrack</span>
          </div>

          <div className="d-none d-lg-block text-muted small">
            Personal Finance Workspace
          </div>

          <div className="d-flex align-items-center gap-3">
            <span className="badge text-bg-light border">
              {user?.currency || 'INR'}
            </span>
            <span className="small fw-semibold d-none d-sm-inline">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm btn-outline-secondary d-lg-none"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Mobile bottom nav strip */}
        <div className="d-lg-none bg-white border-bottom px-2 py-2 d-flex justify-content-around">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `btn btn-sm ${isActive ? 'btn-primary' : 'btn-light'}`
              }
            >
              <i className={`bi ${item.icon} me-1`} />
              <span className="d-none d-sm-inline">{item.label}</span>
            </NavLink>
          ))}
        </div>

        <main className="content-wrap">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
