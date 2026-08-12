import React from 'react';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ activePage, setActivePage }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'planner', label: 'Study Planner', icon: '📅' },
    { id: 'focus', label: 'Focus & Timer', icon: '⏱️' },
    { id: 'stats', label: 'Progress Stats', icon: '📈' },
  ];

  if (!user) return null;

  return (
    <nav className="sidebar-nav">
      <div className="nav-logo">
        <span className="logo-icon">🚀</span>
        <h2>Study Buddy</h2>
      </div>

      <div className="nav-menu">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'nav-item--active' : ''}`}
            onClick={() => setActivePage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="nav-user">
        <div className="user-info">
          <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div className="user-details">
            <span className="user-name">{user.name}</span>
            <span className="user-email">{user.email}</span>
          </div>
        </div>
        <button className="btn btn--secondary logout-btn" onClick={logout}>
          Sign Out 🚪
        </button>
      </div>
    </nav>
  );
};
