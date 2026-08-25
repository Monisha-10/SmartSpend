import Income from '../models/Income.js';
import { isValidObjectId } from 'mongoose';

export const getIncome = async (req, res) => {
  try {
    const income = await Income.find({ userId: req.userId }).sort({ date: -1 });
    res.json(income);
  } catch (error) {
    console.error('Get income error:', error);
    res.status(500).json({ message: 'Failed to fetch income' });
  }
};

export const addIncome = async (req, res) => {
  try {
    const { amount, source, date, description } = req.body;

    if (!amount || !source || !date) {
      return res.status(400).json({ message: 'Amount, source, and date are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const income = new Income({
      userId: req.userId,
      amount,
      source,
      date: new Date(date),
      description: description || '',
    });

    await income.save();
    res.status(201).json(income);
  } catch (error) {
    console.error('Add income error:', error);
    res.status(500).json({ message: 'Failed to add income' });
  }
};

export const updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, source, date, description } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid income ID' });
    }

    if (amount && amount <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const income = await Income.findByIdAndUpdate(
      id,
      {
        amount: amount !== undefined ? amount : undefined,
        source: source !== undefined ? source : undefined,
        date: date ? new Date(date) : undefined,
        description: description !== undefined ? description : undefined,
      },
      { new: true, runValidators: true }
    );

    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    if (income.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json(income);
  } catch (error) {
    console.error('Update income error:', error);
    res.status(500).json({ message: 'Failed to update income' });
  }
};

export const deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid income ID' });
    }

    const income = await Income.findById(id);

    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    if (income.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await Income.findByIdAndDelete(id);
    res.json({ message: 'Income deleted' });
  } catch (error) {
    console.error('Delete income error:', error);
    res.status(500).json({ message: 'Failed to delete income' });
  }
};
