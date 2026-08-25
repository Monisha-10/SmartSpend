import Income from '../models/Income.js';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import RecurringExpense from '../models/RecurringExpense.js';
import mongoose from 'mongoose';

export const getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const userId = new mongoose.Types.ObjectId(req.userId);

    // Get total income
    const totalIncome = await Income.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Get total expenses
    const totalExpenses = await Expense.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Get current month expenses
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);

    const monthExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Get current month income
    const monthIncome = await Income.aggregate([
      {
        $match: {
          userId,
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Get budget
    const budget = await Budget.findOne({
      userId,
      month,
      year,
    });

    // Get category-wise expenses for current month
    const categoryExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    // Get recent transactions
    const recentTransactions = [];

    const recentIncome = await Income.find({ userId })
      .sort({ date: -1 })
      .limit(5);
    recentIncome.forEach(item => {
      recentTransactions.push({
        id: item._id,
        type: 'income',
        amount: item.amount,
        description: item.source,
        date: item.date,
      });
    });

    const recentExpense = await Expense.find({ userId })
      .sort({ date: -1 })
      .limit(5);
    recentExpense.forEach(item => {
      recentTransactions.push({
        id: item._id,
        type: 'expense',
        amount: item.amount,
        description: `${item.category}${item.description ? ': ' + item.description : ''}`,
        date: item.date,
      });
    });

    recentTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Get recurring expenses
    const recurringExpenses = await RecurringExpense.find({
      userId,
      active: true,
    }).sort({ nextDueDate: 1 });

    const incomeTotal = totalIncome[0]?.total || 0;
    const expenseTotal = totalExpenses[0]?.total || 0;
    const balance = incomeTotal - expenseTotal;
    const monthExpenseTotal = monthExpenses[0]?.total || 0;
    const monthIncomeTotal = monthIncome[0]?.total || 0;
    const budgetAmount = budget?.totalBudget || 0;
    const remainingBudget = budgetAmount - monthExpenseTotal;
    const budgetPercentage = budgetAmount > 0 ? (monthExpenseTotal / budgetAmount) * 100 : 0;
    const savingsPercentage = monthIncomeTotal > 0 ? ((monthIncomeTotal - monthExpenseTotal) / monthIncomeTotal) * 100 : 0;

    // Calculate alerts
    const alerts = [];
    
    if (budgetAmount > 0) {
      if (budgetPercentage >= 100) {
        alerts.push({
          type: 'error',
          message: `Budget exceeded by ₹${Math.abs(remainingBudget).toFixed(2)}`,
        });
      } else if (budgetPercentage >= 90) {
        alerts.push({
          type: 'warning',
          message: `Budget 90% used. Only ₹${remainingBudget.toFixed(2)} remaining`,
        });
      } else if (budgetPercentage >= 75) {
        alerts.push({
          type: 'info',
          message: `Budget 75% used. ₹${remainingBudget.toFixed(2)} remaining`,
        });
      }
    }

    // Check for category budget exceeded
    if (budget?.categoryBudgets) {
      categoryExpenses.forEach(cat => {
        const categoryBudget = budget.categoryBudgets[cat._id];
        if (categoryBudget && cat.total > categoryBudget) {
          alerts.push({
            type: 'warning',
            message: `${cat._id} budget exceeded by ₹${(cat.total - categoryBudget).toFixed(2)}`,
          });
        }
      });
    }

    // Highest spending category
    const highestSpending = categoryExpenses.length > 0 ? categoryExpenses[0] : null;

    res.json({
      totalIncome: incomeTotal,
      totalExpenses: expenseTotal,
      balance,
      monthIncomeTotal,
      monthExpenseTotal,
      budget: budgetAmount,
      remainingBudget,
      budgetPercentage: Math.min(budgetPercentage, 100),
      savingsPercentage: Math.max(0, savingsPercentage),
      alerts,
      recentTransactions: recentTransactions.slice(0, 10),
      categoryExpenses,
      highestSpending,
      recurringExpenses,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
};
