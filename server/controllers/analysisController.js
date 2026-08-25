import Income from '../models/Income.js';
import Expense from '../models/Expense.js';
import mongoose from 'mongoose';

export const getAnalysis = async (req, res) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const userId = new mongoose.Types.ObjectId(req.userId);

    // Current month dates
    const currentMonthStart = new Date(currentYear, currentMonth, 1);
    const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);

    // Previous month dates
    const previousMonthStart = new Date(previousYear, previousMonth, 1);
    const previousMonthEnd = new Date(previousYear, previousMonth + 1, 0);

    // Current month income and expenses
    const currentMonthIncome = await Income.aggregate([
      {
        $match: {
          userId,
          date: { $gte: currentMonthStart, $lte: currentMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const currentMonthExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: currentMonthStart, $lte: currentMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Previous month income and expenses
    const previousMonthIncome = await Income.aggregate([
      {
        $match: {
          userId,
          date: { $gte: previousMonthStart, $lte: previousMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const previousMonthExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: previousMonthStart, $lte: previousMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Category-wise current month expenses
    const categoryExpensesCurrentMonth = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: currentMonthStart, $lte: currentMonthEnd },
        },
      },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    // Category-wise previous month expenses
    const categoryExpensesPreviousMonth = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: previousMonthStart, $lte: previousMonthEnd },
        },
      },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]);

    // Extract values
    const currentIncome = currentMonthIncome[0]?.total || 0;
    const currentExpenses = currentMonthExpenses[0]?.total || 0;
    const previousIncome = previousMonthIncome[0]?.total || 0;
    const previousExpenses = previousMonthExpenses[0]?.total || 0;

    const currentSavings = currentIncome - currentExpenses;
    const previousSavings = previousIncome - previousExpenses;

    // Generate insights
    const insights = [];

    const expenseChange = ((currentExpenses - previousExpenses) / (previousExpenses || 1)) * 100;
    if (previousExpenses > 0) {
      if (expenseChange > 10) {
        insights.push(`Total expenses increased by ${Math.abs(expenseChange).toFixed(1)}% compared to last month.`);
      } else if (expenseChange < -10) {
        insights.push(`Total expenses decreased by ${Math.abs(expenseChange).toFixed(1)}% compared to last month.`);
      }
    }

    // Category insights
    categoryExpensesCurrentMonth.forEach(cat => {
      const prevCat = categoryExpensesPreviousMonth.find(p => p._id === cat._id);
      const prevAmount = prevCat?.total || 0;
      if (prevAmount > 0) {
        const catChange = ((cat.total - prevAmount) / prevAmount) * 100;
        if (catChange > 15) {
          insights.push(`${cat._id} spending increased by ${catChange.toFixed(1)}% compared to last month.`);
        }
      }
    });

    if (currentSavings > previousSavings && previousSavings >= 0) {
      const savingsIncrease = currentSavings - previousSavings;
      insights.push(`Your savings increased by ₹${savingsIncrease.toFixed(2)} this month.`);
    }

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const currentMonthName = monthNames[currentMonth];
    const previousMonthName = monthNames[previousMonth];

    res.json({
      currentMonth: currentMonthName,
      previousMonth: previousMonthName,
      currentMonthIncome,
      currentMonthExpenses,
      previousMonthIncome,
      previousMonthExpenses,
      currentIncome,
      currentExpenses,
      currentSavings,
      previousIncome,
      previousExpenses,
      previousSavings,
      categoryExpensesCurrentMonth,
      categoryExpensesPreviousMonth,
      insights,
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ message: 'Failed to fetch analysis data' });
  }
};
