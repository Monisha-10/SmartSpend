import React, { useEffect, useState } from 'react';
import { goalService } from '../services/api';
import { formatCurrency, formatDate, dateToInputFormat } from '../utils/helpers';
import './Goals.css';

export const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    targetDate: '',
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await goalService.getAll();
      setGoals(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.targetAmount || !formData.targetDate) {
      setError('Name, target amount, and target date are required');
      return;
    }

    try {
      if (editingId) {
        await goalService.update(editingId, formData);
      } else {
        await goalService.create(formData);
      }
      fetchGoals();
      setFormData({
        name: '',
        targetAmount: '',
        currentAmount: '',
        targetDate: '',
      });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save goal');
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      targetAmount: item.targetAmount,
      currentAmount: item.currentAmount,
      targetDate: dateToInputFormat(item.targetDate),
    });
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this goal?')) {
      try {
        await goalService.delete(id);
        fetchGoals();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete goal');
      }
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      targetAmount: '',
      currentAmount: '',
      targetDate: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="loading">Loading goals...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Savings Goals</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Goal'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card form-card">
          <h2>{editingId ? 'Edit Savings Goal' : 'Create New Savings Goal'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Goal Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Emergency Fund, Vacation"
                />
              </div>

              <div className="form-group">
                <label>Target Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.targetAmount}
                  onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label>Current Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.currentAmount}
                  onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label>Target Date</label>
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Goal' : 'Create Goal'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="empty-state">
          <p>No savings goals yet</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Create your first savings goal
          </button>
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            const remaining = goal.targetAmount - goal.currentAmount;

            return (
              <div key={goal._id} className="card goal-card">
                <h3>{goal.name}</h3>
                <div className="goal-info">
                  <div className="goal-stat">
                    <span className="label">Target</span>
                    <span className="value">{formatCurrency(goal.targetAmount)}</span>
                  </div>
                  <div className="goal-stat">
                    <span className="label">Current</span>
                    <span className="value">{formatCurrency(goal.currentAmount)}</span>
                  </div>
                  <div className="goal-stat">
                    <span className="label">Remaining</span>
                    <span className={`value ${remaining > 0 ? '' : 'achieved'}`}>
                      {formatCurrency(remaining > 0 ? remaining : 0)}
                    </span>
                  </div>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>

                <div className="goal-progress-text">
                  {progress.toFixed(1)}% completed
                </div>

                <div className="goal-target-date">
                  Target: {formatDate(goal.targetDate)}
                </div>

                <div className="goal-actions">
                  <button
                    className="btn btn-small"
                    style={{ marginRight: '5px' }}
                    onClick={() => handleEdit(goal)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-secondary btn-small"
                    onClick={() => handleDelete(goal._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
