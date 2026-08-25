import React, { useEffect, useState } from 'react';
import { expenseService } from '../services/api';
import { formatCurrency, formatDate, dateToInputFormat } from '../utils/helpers';
import './Expenses.css';

export const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    date: '',
    description: '',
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
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await expenseService.getAll();
      setExpenses(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.amount || !formData.category || !formData.date) {
      setError('Amount, category, and date are required');
      return;
    }

    try {
      if (editingId) {
        await expenseService.update(editingId, formData);
      } else {
        await expenseService.create(formData);
      }
      fetchExpenses();
      setFormData({ amount: '', category: 'Food', date: '', description: '' });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save expense');
    }
  };

  const handleEdit = (item) => {
    setFormData({
      amount: item.amount,
      category: item.category,
      date: dateToInputFormat(item.date),
      description: item.description,
    });
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this expense?')) {
      try {
        await expenseService.delete(id);
        fetchExpenses();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete expense');
      }
    }
  };

  const handleCancel = () => {
    setFormData({ amount: '', category: 'Food', date: '', description: '' });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="loading">Loading expenses...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Expenses</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Expense'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card form-card">
          <h2>{editingId ? 'Edit Expense' : 'Add New Expense'}</h2>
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
                <label>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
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
                {editingId ? 'Update' : 'Add Expense'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {expenses.length === 0 ? (
        <div className="empty-state">
          <p>No expenses recorded yet</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Add your first expense
          </button>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((item) => (
                <tr key={item._id}>
                  <td>{formatDate(item.date)}</td>
                  <td>
                    <span className="category-badge">{item.category}</span>
                  </td>
                  <td className="text-negative">{formatCurrency(item.amount)}</td>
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
