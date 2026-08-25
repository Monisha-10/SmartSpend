import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  month: {
    type: Number,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
  totalBudget: {
    type: Number,
    required: true,
    min: 0,
  },
  categoryBudgets: {
    Food: Number,
    Travel: Number,
    Shopping: Number,
    Bills: Number,
    Education: Number,
    Health: Number,
    Entertainment: Number,
    Other: Number,
  },
}, { timestamps: true });

// Unique index for userId, month, year
budgetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);
