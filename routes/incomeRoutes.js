const express = require('express');
const { createIncome, getIncomes, updateIncome, deleteIncome } = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');
const { body } = require('express-validator');

const router = express.Router();

router.post(
  '/', protect,
  [
    body('source').notEmpty().withMessage('Source is required'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be positive'),
    body('date').optional().isISO8601().withMessage('Invalid date'),
  ],
 
  createIncome
);

router.get('/', protect, getIncomes);
router.put('/:id', protect, updateIncome);
router.delete('/:id', protect, deleteIncome);

module.exports = router;
