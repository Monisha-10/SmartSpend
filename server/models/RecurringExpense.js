import mongoose from 'mongoose';

const recurringExpenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    enum: ['Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other'],
    required: true,
  },
  nextDueDate: {
    type: Date,
    required: true,
  },
  frequency: {
    type: String,
    enum: ['monthly'],
    default: 'monthly',
  },
  active: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

export default mongoose.model('RecurringExpense', recurringExpenseSchema);
