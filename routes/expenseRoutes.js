const express = require('express');
const { body } = require('express-validator');
const { 
    list,
    createExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
    getCategorySummary
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

//public routes
router.get('/', list); //

router.post('/', [
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('description').optional().isString().withMessage('Description must be a string'),
    body('type').optional().isIn(['expense', 'income']).withMessage('Type must be either income or expense'),
    // body('category').notEmpty().withMessage('Category is required'),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO date')
], createExpense);

router.get('/:id', getExpenses); // Assuming you want to fetch a specific expense by ID
router.put('/:id', [
    body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('description').optional().isString().withMessage('Description must be a string'),
    body('type').optional().isIn(['expense', 'income']).withMessage('Type must be either income or expense'),
    body('category').optional().notEmpty().withMessage('Category cannot be empty'),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO date')
], updateExpense);
router.get("/expenses/category-summary", protect, getCategorySummary);

router.delete('/:id', deleteExpense);

module.exports = router;
