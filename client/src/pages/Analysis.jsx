import React, { useEffect, useState } from 'react';
import { analysisService } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Analysis.css';

export const Analysis = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      const response = await analysisService.get();
      setAnalysis(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading analysis...</div>;
  if (!analysis) return <div className="alert alert-error">{error}</div>;

  const comparisonData = [
    {
      month: analysis.previousMonth,
      income: analysis.previousIncome,
      expenses: analysis.previousExpenses,
    },
    {
      month: analysis.currentMonth,
      income: analysis.currentIncome,
      expenses: analysis.currentExpenses,
    },
  ];

  return (
    <div className="page-container">
      <h1>Spending Analysis</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Current Month Income</div>
          <div className="stat-value positive">{formatCurrency(analysis.currentIncome)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Current Month Expenses</div>
          <div className="stat-value negative">{formatCurrency(analysis.currentExpenses)}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Current Savings</div>
          <div className={`stat-value ${analysis.currentSavings >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(analysis.currentSavings)}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Previous Month Savings</div>
          <div className={`stat-value ${analysis.previousSavings >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(analysis.previousSavings)}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h2 className="card-title">Income vs Expenses</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="income" fill="#4CAF50" />
              <Bar dataKey="expenses" fill="#f44336" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {analysis.categoryExpensesCurrentMonth && analysis.categoryExpensesCurrentMonth.length > 0 && (
          <div className="card">
            <h2 className="card-title">Category Breakdown</h2>
            <div className="category-list">
              {analysis.categoryExpensesCurrentMonth.map((cat) => (
                <div key={cat._id} className="category-item">
                  <div className="category-name">{cat._id}</div>
                  <div className="category-amount">{formatCurrency(cat.total)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {analysis.insights && analysis.insights.length > 0 && (
        <div className="card insights-card">
          <h2 className="card-title">💡 Smart Insights</h2>
          <div className="insights-list">
            {analysis.insights.map((insight, idx) => (
              <div key={idx} className="insight-item">
                <span className="insight-icon">→</span>
                <span className="insight-text">{insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card comparison-card">
        <h2 className="card-title">Month Comparison</h2>
        <div className="comparison-grid">
          <div className="comparison-month">
            <h3>{analysis.previousMonth}</h3>
            <div className="comparison-stat">
              <span className="label">Income</span>
              <span className="value positive">{formatCurrency(analysis.previousIncome)}</span>
            </div>
            <div className="comparison-stat">
              <span className="label">Expenses</span>
              <span className="value negative">{formatCurrency(analysis.previousExpenses)}</span>
            </div>
            <div className="comparison-stat">
              <span className="label">Savings</span>
              <span className={`value ${analysis.previousSavings >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(analysis.previousSavings)}
              </span>
            </div>
          </div>

          <div className="comparison-month">
            <h3>{analysis.currentMonth}</h3>
            <div className="comparison-stat">
              <span className="label">Income</span>
              <span className="value positive">{formatCurrency(analysis.currentIncome)}</span>
            </div>
            <div className="comparison-stat">
              <span className="label">Expenses</span>
              <span className="value negative">{formatCurrency(analysis.currentExpenses)}</span>
            </div>
            <div className="comparison-stat">
              <span className="label">Savings</span>
              <span className={`value ${analysis.currentSavings >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(analysis.currentSavings)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
