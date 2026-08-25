import React, { useEffect, useState } from 'react';
import { budgetService } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import './Budget.css';

export const Budget = () => {
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    totalBudget: '',
    categoryBudgets: {},
  });

  const categories = [
    'Food',
    'Travel',
    'Shopping',
    'Bills',
    'Education',
    'Health',
    'Entertainment',
    'Other',
  ];

  useEffect(() => {
    fetchBudget();
  }, []);

  const fetchBudget = async () => {
    try {
      setLoading(true);
      const response = await budgetService.get();
      setBudget(response.data);
      setFormData({
        totalBudget: response.data.totalBudget || '',
        categoryBudgets: response.data.categoryBudgets || {},
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch budget');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.totalBudget || formData.totalBudget <= 0) {
      setError('Total budget must be greater than 0');
      return;
    }

    try {
      if (budget?._id) {
        await budgetService.update(budget._id, formData);
      } else {
        await budgetService.create(formData);
      }
      fetchBudget();
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save budget');
    }
  };

  const handleCategoryChange = (category, value) => {
    setFormData({
      ...formData,
      categoryBudgets: {
        ...formData.categoryBudgets,
        [category]: value ? parseFloat(value) : undefined,
      },
    });
  };

  if (loading) return <div className="loading">Loading budget...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Budget</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : budget?.totalBudget ? '✎ Edit Budget' : '+ Set Budget'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card form-card">
          <h2>{budget?.totalBudget ? 'Edit Budget' : 'Set Monthly Budget'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Total Monthly Budget</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.totalBudget}
                onChange={(e) => setFormData({ ...formData, totalBudget: e.target.value })}
                placeholder="e.g., 50000"
              />
            </div>

            <h3 className="section-title">Category Budgets (Optional)</h3>
            <div className="category-budgets-grid">
              {categories.map((cat) => (
                <div key={cat} className="form-group">
                  <label>{cat}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.categoryBudgets[cat] || ''}
                    onChange={(e) => handleCategoryChange(cat, e.target.value)}
                    placeholder={`${cat} budget`}
                  />
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Save Budget
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {budget?.totalBudget ? (
        <div className="card">
          <h2 className="card-title">Current Budget</h2>
          <div className="budget-display">
            <div className="budget-main">
              <div className="budget-stat">
                <span className="label">Total Monthly Budget</span>
                <span className="value">{formatCurrency(budget.totalBudget)}</span>
              </div>
            </div>

            {Object.keys(budget.categoryBudgets || {}).length > 0 && (
              <div className="category-budgets-display">
                <h3 className="section-title">Category Budgets</h3>
                <div className="categories-grid">
                  {categories.map((cat) => {
                    const catBudget = budget.categoryBudgets?.[cat];
                    const used = budget.categoryUsage?.[cat]?.used || 0;
                    const remaining = budget.categoryUsage?.[cat]?.remaining;
                    const percentage = budget.categoryUsage?.[cat]?.percentage || 0;
                    return catBudget ? (
                      <div key={cat} className="category-budget-item">
                        <div className="category-budget-label">{cat}</div>
                        <div className="category-budget-value">
                          {formatCurrency(catBudget)}
                        </div>
                        <div style={{ fontSize: '13px', color: '#666' }}>
                          Used: {formatCurrency(used)} • Remaining: {remaining === null ? '-' : formatCurrency(remaining)} • {percentage.toFixed(1)}%
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <p>No budget set yet</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Set your monthly budget
          </button>
        </div>
      )}
    </div>
  );
};
