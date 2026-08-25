import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

export const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await dashboardService.get();
      setDashboard(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  if (!dashboard) return <div className="alert alert-error">{error}</div>;

  const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#f44336', '#9C27B0', '#00BCD4', '#FFEB3B', '#795548'];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="quick-actions">
          <Link to="/income" className="btn btn-primary btn-small">+ Add Income</Link>
          <Link to="/expenses" className="btn btn-primary btn-small">+ Add Expense</Link>
          <Link to="/budget" className="btn btn-primary btn-small">Set Budget</Link>
          <Link to="/recurring" className="btn btn-primary btn-small">+ Recurring</Link>
          <Link to="/goals" className="btn btn-primary btn-small">+ Goal</Link>
        </div>
      </div>

      {dashboard.alerts && dashboard.alerts.length > 0 && (
        <div className="alerts-section">
          <h3>⚠️ Smart Alerts</h3>
          {dashboard.alerts.map((alert, idx) => (
            <div key={idx} className={`alert alert-${alert.type}`}>
              {alert.message}
            </div>
          ))}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Income</div>
          <div className="stat-value positive">{formatCurrency(dashboard.totalIncome)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value negative">{formatCurrency(dashboard.totalExpenses)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Balance</div>
          <div className={`stat-value ${dashboard.balance >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(dashboard.balance)}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">This Month Income</div>
          <div className="stat-value positive">{formatCurrency(dashboard.monthIncomeTotal)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">This Month Expenses</div>
          <div className="stat-value negative">{formatCurrency(dashboard.monthExpenseTotal)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Savings %</div>
          <div className="stat-value">{dashboard.savingsPercentage.toFixed(1)}%</div>
        </div>

        {dashboard.budget > 0 && (
          <div className="stat-card">
            <div className="stat-label">Budget Remaining</div>
            <div className={`stat-value ${dashboard.remainingBudget >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(dashboard.remainingBudget)}
            </div>
          </div>
        )}

        {dashboard.highestSpending && (
          <div className="stat-card">
            <div className="stat-label">Highest Spending</div>
            <div className="stat-value">{dashboard.highestSpending._id}</div>
            <div style={{ fontSize: '14px', color: '#666' }}>
              {formatCurrency(dashboard.highestSpending.total)}
            </div>
          </div>
        )}
      </div>

      {dashboard.budget > 0 && (
        <div className="card">
          <h2 className="card-title">Budget Progress</h2>
          <div className="budget-progress">
            <div className="budget-info">
              <div className="budget-stat">
                <span className="label">Total Budget:</span>
                <span className="value">{formatCurrency(dashboard.budget)}</span>
              </div>
              <div className="budget-stat">
                <span className="label">Used:</span>
                <span className="value">{formatCurrency(dashboard.monthExpenseTotal)}</span>
              </div>
              <div className="budget-stat">
                <span className="label">Remaining:</span>
                <span className={`value ${dashboard.remainingBudget >= 0 ? '' : 'negative'}`}>
                  {formatCurrency(dashboard.remainingBudget)}
                </span>
              </div>
              <div className="budget-stat">
                <span className="label">Used:</span>
                <span className="value">{dashboard.budgetPercentage.toFixed(1)}%</span>
              </div>
            </div>
            <div className="budget-bar-container">
              <div className="progress-bar">
                <div
                  className={`progress-fill ${
                    dashboard.budgetPercentage >= 100 ? 'danger' : 
                    dashboard.budgetPercentage >= 90 ? 'warning' : ''
                  }`}
                  style={{ width: `${Math.min(dashboard.budgetPercentage, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {dashboard.categoryExpenses && dashboard.categoryExpenses.length > 0 && (
        <div className="charts-grid">
          <div className="card">
            <h2 className="card-title">Category Breakdown</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dashboard.categoryExpenses}
                  dataKey="total"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {dashboard.categoryExpenses.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="card-title">Top Categories</h2>
            <div className="category-list">
              {dashboard.categoryExpenses.map((cat, idx) => (
                <div key={idx} className="category-item">
                  <div className="category-name">{cat._id}</div>
                  <div className="category-amount">{formatCurrency(cat.total)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {dashboard.recentTransactions && dashboard.recentTransactions.length > 0 && (
        <div className="card">
          <h2 className="card-title">Recent Transactions</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentTransactions.map((txn, idx) => (
                <tr key={idx}>
                  <td>{new Date(txn.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${txn.type}`}>
                      {txn.type === 'income' ? '↓ Income' : '↑ Expense'}
                    </span>
                  </td>
                  <td>{txn.description}</td>
                  <td className={txn.type === 'income' ? 'text-positive' : 'text-negative'}>
                    {txn.type === 'income' ? '+' : '-'} {formatCurrency(txn.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dashboard.recurringExpenses && dashboard.recurringExpenses.length > 0 && (
        <div className="card">
          <h2 className="card-title">Upcoming Recurring Expenses</h2>
          <div className="recurring-list">
            {dashboard.recurringExpenses.slice(0, 5).map((rec, idx) => (
              <div key={idx} className="recurring-item">
                <div className="recurring-info">
                  <div className="recurring-name">{rec.name}</div>
                  <div className="recurring-date">Due: {new Date(rec.nextDueDate).toLocaleDateString()}</div>
                </div>
                <div className="recurring-amount">{formatCurrency(rec.amount)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
