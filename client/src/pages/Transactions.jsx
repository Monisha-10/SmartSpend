import React, { useEffect, useState } from 'react';
import { incomeService, expenseService } from '../services/api';
import { formatCurrency, formatDate, exportToCSV } from '../utils/helpers';
import './Transactions.css';

export const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    search: '',
    dateFrom: '',
    dateTo: '',
    amountFrom: '',
    amountTo: '',
    sortBy: 'newest',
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
    fetchTransactions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, transactions]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const [incomeRes, expenseRes] = await Promise.all([
        incomeService.getAll(),
        expenseService.getAll(),
      ]);

      const allTxns = [
        ...incomeRes.data.map((item) => ({
          ...item,
          type: 'income',
          description: item.source,
        })),
        ...expenseRes.data.map((item) => ({
          ...item,
          type: 'expense',
          description: item.category,
        })),
      ];

      setTransactions(allTxns);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    if (filters.type !== 'all') {
      filtered = filtered.filter((t) => t.type === filters.type);
    }

    if (filters.category !== 'all') {
      filtered = filtered.filter((t) => {
        if (t.type === 'income') return false;
        return t.category === filters.category;
      });
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.description.toLowerCase().includes(searchLower) ||
          (t.source && t.source.toLowerCase().includes(searchLower)) ||
          (t.category && t.category.toLowerCase().includes(searchLower))
      );
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      filtered = filtered.filter((t) => new Date(t.date) >= fromDate);
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59);
      filtered = filtered.filter((t) => new Date(t.date) <= toDate);
    }

    if (filters.amountFrom) {
      filtered = filtered.filter((t) => t.amount >= parseFloat(filters.amountFrom));
    }

    if (filters.amountTo) {
      filtered = filtered.filter((t) => t.amount <= parseFloat(filters.amountTo));
    }

    if (filters.sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (filters.sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    setFilteredTransactions(filtered);
  };

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert('No transactions to export');
      return;
    }

    const data = filteredTransactions.map((t) => ({
      Date: formatDate(t.date),
      Type: t.type === 'income' ? 'Income' : 'Expense',
      Description: t.description,
      Amount: t.amount,
      Category: t.category || t.source || '-',
    }));

    exportToCSV(data, 'transactions');
  };

  if (loading) return <div className="loading">Loading transactions...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Transactions</h1>
        <button className="btn btn-primary" onClick={handleExportCSV}>
          📥 Export CSV
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card filters-card">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="form-group">
            <label>Type</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              disabled={filters.type === 'income'}
            >
              <option value="all">All</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Search</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search description..."
            />
          </div>

          <div className="form-group">
            <label>Date From</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Date To</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Amount From</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.amountFrom}
              onChange={(e) => setFilters({ ...filters, amountFrom: e.target.value })}
              placeholder="Min amount"
            />
          </div>

          <div className="form-group">
            <label>Amount To</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.amountTo}
              onChange={(e) => setFilters({ ...filters, amountTo: e.target.value })}
              placeholder="Max amount"
            />
          </div>

          <div className="form-group">
            <label>Sort By</label>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <button
            className="btn btn-secondary"
            onClick={() =>
              setFilters({
                type: 'all',
                category: 'all',
                search: '',
                dateFrom: '',
                dateTo: '',
                amountFrom: '',
                amountTo: '',
                sortBy: 'newest',
              })
            }
          >
            Reset Filters
          </button>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions match your filters</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((txn) => (
                <tr key={txn._id}>
                  <td>{formatDate(txn.date)}</td>
                  <td>
                    <span className={`badge badge-${txn.type}`}>
                      {txn.type === 'income' ? '↓ Income' : '↑ Expense'}
                    </span>
                  </td>
                  <td>{txn.description}</td>
                  <td>{txn.category || txn.source || '-'}</td>
                  <td className={txn.type === 'income' ? 'text-positive' : 'text-negative'}>
                    {txn.type === 'income' ? '+' : '-'} {formatCurrency(txn.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '20px', color: '#999', fontSize: '12px' }}>
        Showing {filteredTransactions.length} of {transactions.length} transactions
      </div>
    </div>
  );
};
