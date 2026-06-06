// routes/ai.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { extractExpense } = require('../controllers/aiController');

// Protected AI route
router.post('/extract-expense', auth, extractExpense);

module.exports = router;
