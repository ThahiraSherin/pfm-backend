const express = require('express');
const { protect } = require('../middleware/auth');
const { createBudget, getBudgets, updateBudget, deleteBudget } = require('../controllers/budgetController');
const { body } = require('express-validator');

// Create a new router instance
const router = express.Router();

// Protect the routes to ensure only authenticated users can access them
router.post('/',[
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('description').optional().isString().withMessage('Description must be a string'),
    body('category').notEmpty().withMessage('Category is required'),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO date')
] , protect, createBudget); // Protect the route to ensure only authenticated users can create budgets

router.get('/', protect, getBudgets); // Protect the route to ensure only authenticated users can fetch their budgets   

router.put('/:id', [
    body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('description').optional().isString().withMessage('Description must be a string'),
    body('category').optional().notEmpty().withMessage('Category cannot be empty'),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO date')
], protect, updateBudget); // Protect the route to ensure only authenticated users can update budgets   

router.delete('/:id', protect, deleteBudget);


// Export the router
module.exports = router;