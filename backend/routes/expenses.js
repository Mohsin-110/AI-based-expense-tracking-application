// routes/expenses.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getExpenses, addExpense, deleteExpense } = require('../controllers/expenseController');

// All expense routes require authentication
router.use(auth);

router.get('/', getExpenses);
router.post('/', addExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
