import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';
import mongoose, { isValidObjectId } from 'mongoose';

export const getBudget = async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    let budget = await Budget.findOne({
      userId: req.userId,
      month,
      year,
    });

    if (!budget) {
      budget = {
        userId: req.userId,
        month,
        year,
        totalBudget: 0,
        categoryBudgets: {},
      };
    }

    // Calculate used amounts per category for the current month
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);

    const categoryExpenses = await Expense.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.userId),
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]);

    const categoryUsage = {};
    const catBudgets = budget.categoryBudgets || {};
    Object.keys(catBudgets).forEach((cat) => {
      const used = categoryExpenses.find(c => c._id === cat)?.total || 0;
      const remaining = (catBudgets[cat] || 0) - used;
      const percentage = catBudgets[cat] > 0 ? (used / catBudgets[cat]) * 100 : 0;
      categoryUsage[cat] = { used, remaining, percentage };
    });

    // Also include any categories that have expenses but no defined budget
    categoryExpenses.forEach(c => {
      if (!categoryUsage[c._id]) {
        categoryUsage[c._id] = { used: c.total, remaining: null, percentage: 0 };
      }
    });

    // Attach categoryUsage to returned budget object
    if (budget && typeof budget.toObject === 'function') {
      budget = budget.toObject();
    }
    budget.categoryUsage = categoryUsage;

    res.json(budget);
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({ message: 'Failed to fetch budget' });
  }
};

export const createOrUpdateBudget = async (req, res) => {
  try {
    const { totalBudget, categoryBudgets } = req.body;

    if (totalBudget && totalBudget <= 0) {
      return res.status(400).json({ message: 'Budget must be positive' });
    }

    if (!totalBudget) {
      return res.status(400).json({ message: 'Total budget is required' });
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    let budget = await Budget.findOne({
      userId: req.userId,
      month,
      year,
    });

    if (!budget) {
      budget = new Budget({
        userId: req.userId,
        month,
        year,
        totalBudget,
        categoryBudgets: categoryBudgets || {},
      });
    } else {
      budget.totalBudget = totalBudget;
      if (categoryBudgets) {
        budget.categoryBudgets = categoryBudgets;
      }
    }

    await budget.save();
    res.status(201).json(budget);
  } catch (error) {
    console.error('Create/Update budget error:', error);
    res.status(500).json({ message: 'Failed to save budget' });
  }
};

export const updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const { totalBudget, categoryBudgets } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }

    if (totalBudget && totalBudget <= 0) {
      return res.status(400).json({ message: 'Budget must be positive' });
    }

    const budget = await Budget.findById(id);

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    if (budget.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (totalBudget !== undefined) budget.totalBudget = totalBudget;
    if (categoryBudgets !== undefined) budget.categoryBudgets = categoryBudgets;

    await budget.save();
    res.json(budget);
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({ message: 'Failed to update budget' });
  }
};
