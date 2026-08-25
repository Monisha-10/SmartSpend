import SavingsGoal from '../models/SavingsGoal.js';
import { isValidObjectId } from 'mongoose';

export const getGoals = async (req, res) => {
  try {
    const goals = await SavingsGoal.find({ userId: req.userId }).sort({ targetDate: 1 });
    res.json(goals);
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ message: 'Failed to fetch savings goals' });
  }
};

export const addGoal = async (req, res) => {
  try {
    const { name, targetAmount, currentAmount, targetDate } = req.body;

    if (!name || !targetAmount || !targetDate) {
      return res.status(400).json({ message: 'Name, target amount, and target date are required' });
    }

    if (targetAmount <= 0) {
      return res.status(400).json({ message: 'Target amount must be positive' });
    }

    const goal = new SavingsGoal({
      userId: req.userId,
      name,
      targetAmount,
      currentAmount: currentAmount || 0,
      targetDate: new Date(targetDate),
    });

    await goal.save();
    res.status(201).json(goal);
  } catch (error) {
    console.error('Add goal error:', error);
    res.status(500).json({ message: 'Failed to add savings goal' });
  }
};

export const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, targetAmount, currentAmount, targetDate } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid goal ID' });
    }

    if (targetAmount && targetAmount <= 0) {
      return res.status(400).json({ message: 'Target amount must be positive' });
    }

    const goal = await SavingsGoal.findById(id);

    if (!goal) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    if (goal.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (name !== undefined) goal.name = name;
    if (targetAmount !== undefined) goal.targetAmount = targetAmount;
    if (currentAmount !== undefined) goal.currentAmount = currentAmount;
    if (targetDate !== undefined) goal.targetDate = new Date(targetDate);

    await goal.save();
    res.json(goal);
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ message: 'Failed to update savings goal' });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid goal ID' });
    }

    const goal = await SavingsGoal.findById(id);

    if (!goal) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    if (goal.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await SavingsGoal.findByIdAndDelete(id);
    res.json({ message: 'Savings goal deleted' });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ message: 'Failed to delete savings goal' });
  }
};
