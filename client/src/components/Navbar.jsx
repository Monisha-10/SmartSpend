import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Navbar.css';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          💰 SmartSpend
        </Link>

        {isAuthenticated ? (
          <div className="navbar-menu">
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/income" className="nav-link">Income</Link>
            <Link to="/expenses" className="nav-link">Expenses</Link>
            <Link to="/transactions" className="nav-link">Transactions</Link>
            <Link to="/budget" className="nav-link">Budget</Link>
            <Link to="/recurring" className="nav-link">Recurring</Link>
            <Link to="/analysis" className="nav-link">Analysis</Link>
            <Link to="/goals" className="nav-link">Goals</Link>
            <div className="nav-user">
              <span className="user-name">{user?.name}</span>
              <button onClick={handleLogout} className="btn-logout">Logout</button>
            </div>
          </div>
        ) : (
          <div className="navbar-menu">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};
