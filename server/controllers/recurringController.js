import RecurringExpense from '../models/RecurringExpense.js';
import Expense from '../models/Expense.js';
import { isValidObjectId } from 'mongoose';

export const getRecurring = async (req, res) => {
  try {
    const recurring = await RecurringExpense.find({ userId: req.userId }).sort({ nextDueDate: 1 });
    res.json(recurring);
  } catch (error) {
    console.error('Get recurring error:', error);
    res.status(500).json({ message: 'Failed to fetch recurring expenses' });
  }
};

export const addRecurring = async (req, res) => {
  try {
    const { name, amount, category, nextDueDate, frequency } = req.body;

    if (!name || !amount || !category || !nextDueDate) {
      return res.status(400).json({ message: 'Name, amount, category, and date are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const validCategories = ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    const recurring = new RecurringExpense({
      userId: req.userId,
      name,
      amount,
      category,
      nextDueDate: new Date(nextDueDate),
      frequency: frequency || 'monthly',
      active: true,
    });

    await recurring.save();
    res.status(201).json(recurring);
  } catch (error) {
    console.error('Add recurring error:', error);
    res.status(500).json({ message: 'Failed to add recurring expense' });
  }
};

export const updateRecurring = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, category, nextDueDate, frequency, active } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid recurring expense ID' });
    }

    if (amount && amount <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const recurring = await RecurringExpense.findById(id);

    if (!recurring) {
      return res.status(404).json({ message: 'Recurring expense not found' });
    }

    if (recurring.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const validCategories = ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other'];
    if (category && !validCategories.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    if (name !== undefined) recurring.name = name;
    if (amount !== undefined) recurring.amount = amount;
    if (category !== undefined) recurring.category = category;
    if (nextDueDate !== undefined) recurring.nextDueDate = new Date(nextDueDate);
    if (frequency !== undefined) recurring.frequency = frequency;
    if (active !== undefined) recurring.active = active;

    await recurring.save();
    res.json(recurring);
  } catch (error) {
    console.error('Update recurring error:', error);
    res.status(500).json({ message: 'Failed to update recurring expense' });
  }
};

export const deleteRecurring = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid recurring expense ID' });
    }

    const recurring = await RecurringExpense.findById(id);

    if (!recurring) {
      return res.status(404).json({ message: 'Recurring expense not found' });
    }

    if (recurring.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await RecurringExpense.findByIdAndDelete(id);
    res.json({ message: 'Recurring expense deleted' });
  } catch (error) {
    console.error('Delete recurring error:', error);
    res.status(500).json({ message: 'Failed to delete recurring expense' });
  }
};

// Process due recurring expenses (can be invoked via route or on server startup)
export const processDueRecurrings = async () => {
  try {
    const now = new Date();
    // Find active recurring expenses with nextDueDate on or before today
    const dueList = await RecurringExpense.find({ active: true, nextDueDate: { $lte: now } });

    const created = [];

    for (const rec of dueList) {
      // Create an Expense record for the due recurring expense
      const expense = new Expense({
        userId: rec.userId,
        amount: rec.amount,
        category: rec.category,
        date: rec.nextDueDate,
        description: rec.name,
      });

      await expense.save();

      // Advance nextDueDate by one month while preserving day
      const nd = new Date(rec.nextDueDate);
      nd.setMonth(nd.getMonth() + 1);
      rec.nextDueDate = nd;
      await rec.save();

      created.push({ recurringId: rec._id, expenseId: expense._id });
    }

    return { count: created.length, details: created };
  } catch (error) {
    console.error('Process recurring error:', error);
    throw error;
  }
};

// Express route handler wrapper
export const processRecurring = async (req, res) => {
  try {
    const result = await processDueRecurrings();
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to process recurring expenses' });
  }
};
