import React, { useEffect, useState } from 'react';
import { incomeService } from '../services/api';
import { formatCurrency, formatDate, dateToInputFormat } from '../utils/helpers';
import './Income.css';

export const Income = () => {
  const [income, setIncome] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    source: '',
    date: '',
    description: '',
  });

  useEffect(() => {
    fetchIncome();
  }, []);

  const fetchIncome = async () => {
    try {
      setLoading(true);
      const response = await incomeService.getAll();
      setIncome(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch income');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.amount || !formData.source || !formData.date) {
      setError('Amount, source, and date are required');
      return;
    }

    try {
      if (editingId) {
        await incomeService.update(editingId, formData);
      } else {
        await incomeService.create(formData);
      }
      fetchIncome();
      setFormData({ amount: '', source: '', date: '', description: '' });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save income');
    }
  };

  const handleEdit = (item) => {
    setFormData({
      amount: item.amount,
      source: item.source,
      date: dateToInputFormat(item.date),
      description: item.description,
    });
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this income?')) {
      try {
        await incomeService.delete(id);
        fetchIncome();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete income');
      }
    }
  };

  const handleCancel = () => {
    setFormData({ amount: '', source: '', date: '', description: '' });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="loading">Loading income...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Income</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Income'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card form-card">
          <h2>{editingId ? 'Edit Income' : 'Add New Income'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label>Source</label>
                <input
                  type="text"
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  placeholder="e.g., Salary, Freelance"
                />
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional notes"
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Add Income'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {income.length === 0 ? (
        <div className="empty-state">
          <p>No income records yet</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Add your first income
          </button>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Source</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {income.map((item) => (
                <tr key={item._id}>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.source}</td>
                  <td className="text-positive">{formatCurrency(item.amount)}</td>
                  <td>{item.description || '-'}</td>
                  <td>
                    <button
                      className="btn btn-small"
                      style={{ marginRight: '5px' }}
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
