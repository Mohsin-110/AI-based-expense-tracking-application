// controllers/expenseController.js
const Expense = require('../models/Expense');

// GET /api/expenses — fetch all expenses for logged-in user
exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user._id })
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json(expenses);
  } catch (e) {
    console.error('getExpenses error:', e);
    res.status(500).json({ message: 'Failed to fetch expenses' });
  }
};

// POST /api/expenses — add a new expense
exports.addExpense = async (req, res) => {
  try {
    const { amount, category, date, note } = req.body;

    if (!amount || !date) {
      return res.status(400).json({ message: 'Amount and date are required' });
    }

    const expense = await Expense.create({
      userId: req.user._id,
      amount: Number(amount),
      category: category || 'other',
      date,
      note: note || '',
    });

    res.status(201).json(expense);
  } catch (e) {
    console.error('addExpense error:', e);
    res.status(500).json({ message: 'Failed to add expense' });
  }
};

// DELETE /api/expenses/:id — delete an expense
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    await expense.deleteOne();
    res.json({ message: 'Expense deleted successfully' });
  } catch (e) {
    console.error('deleteExpense error:', e);
    res.status(500).json({ message: 'Failed to delete expense' });
  }
};
