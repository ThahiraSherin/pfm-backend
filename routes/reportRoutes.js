const express = require('express');
const { protect } = require('../middleware/auth');
const {
  budgetReport,
  incomeVsExpense,
  monthlyReport,
  getExpensesByCategory,
  generatePDFReport
} = require('../controllers/reportController');

const router = express.Router();

router.get('/expenses/category', protect, getExpensesByCategory);
router.get('/budget', protect, budgetReport);
router.get('/income-vs-expense', protect, incomeVsExpense);
router.get('/monthly', protect, monthlyReport);
router.get('/generate-pdf', protect, generatePDFReport);

module.exports = router;
