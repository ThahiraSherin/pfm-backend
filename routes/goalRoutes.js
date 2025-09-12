const express =require('express');
const { protect } = require('../middleware/auth');
const { createGoal, getGoals, updateGoal, deleteGoal } = require('../controllers/goalController');
const { body } = require('express-validator');


const router = express.Router(); // Import the protect middleware to secure routes

router.post('/', [
    // Validation can be added here if needed
    body('title').notEmpty().withMessage('Title is required'),
    body('targetAmount').isFloat({ gt: 0 }).withMessage('Target amount must be a positive number'),
    body('deadline').optional().isISO8601().withMessage('Deadline must be a valid ISO date')
], protect, createGoal );// Protect the route to ensure only authenticated users can create goals

router.get('/', protect, getGoals); // Protect the route to ensure only authenticated users can fetch their goals

router.put('/:id', [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('targetAmount').optional().isFloat({ gt: 0 }).withMessage('Target amount must be a positive number'),
    body('deadline').optional().isISO8601().withMessage('Deadline must be a valid ISO date')
], protect, updateGoal); // Protect the route to ensure only authenticated users can update goals   

router.delete('/:id', protect, deleteGoal); // Protect the route to ensure only authenticated users can delete goals


// Export the router for use in the main application
module.exports = router; 