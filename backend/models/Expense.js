// models/Expense.js
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount must be positive'],
  },
  category: {
    type: String,
    required: true,
    enum: ['food', 'groceries', 'rent', 'travel', 'transport', 'entertainment', 'health', 'shopping', 'utilities', 'education', 'other'],
    default: 'other',
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true,
  },
  note: {
    type: String,
    trim: true,
    default: '',
  },
}, { timestamps: true });

// Index for fast user queries
expenseSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
