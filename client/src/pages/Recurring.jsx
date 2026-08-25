import React, { useEffect, useState } from 'react';
import { recurringService } from '../services/api';
import { formatCurrency, formatDate, dateToInputFormat } from '../utils/helpers';
import './Recurring.css';

export const Recurring = () => {
  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: 'Bills',
    nextDueDate: '',
    frequency: 'monthly',
    active: true,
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
    fetchRecurring();
  }, []);

  const fetchRecurring = async () => {
    try {
      setLoading(true);
      const response = await recurringService.getAll();
      setRecurring(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch recurring expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.amount || !formData.category || !formData.nextDueDate) {
      setError('All fields are required');
      return;
    }

    try {
      if (editingId) {
        await recurringService.update(editingId, formData);
      } else {
        await recurringService.create(formData);
      }
      fetchRecurring();
      setFormData({
        name: '',
        amount: '',
        category: 'Bills',
        nextDueDate: '',
        frequency: 'monthly',
        active: true,
      });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save recurring expense');
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      amount: item.amount,
      category: item.category,
      nextDueDate: dateToInputFormat(item.nextDueDate),
      frequency: item.frequency,
      active: item.active,
    });
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this recurring expense?')) {
      try {
        await recurringService.delete(id);
        fetchRecurring();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete recurring expense');
      }
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      amount: '',
      category: 'Bills',
      nextDueDate: '',
      frequency: 'monthly',
      active: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="loading">Loading recurring expenses...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Recurring Expenses</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Recurring'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card form-card">
          <h2>{editingId ? 'Edit Recurring Expense' : 'Add Recurring Expense'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Rent, Netflix"
                />
              </div>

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
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Next Due Date</label>
                <input
                  type="date"
                  value={formData.nextDueDate}
                  onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.active ? 'active' : 'inactive'}
                  onChange={(e) => setFormData({ ...formData, active: e.target.value === 'active' })}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Add Recurring'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {recurring.length === 0 ? (
        <div className="empty-state">
          <p>No recurring expenses yet</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Add your first recurring expense
          </button>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Next Due</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recurring.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td className="text-negative">{formatCurrency(item.amount)}</td>
                  <td>
                    <span className="category-badge">{item.category}</span>
                  </td>
                  <td>{formatDate(item.nextDueDate)}</td>
                  <td>
                    <span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>
                      {item.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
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
