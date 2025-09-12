const Income = require('../models/Income');

// Create new income
const createIncome = async (req, res) => {
  try {
    console.log('Create income request received:', req.user);
    const { source, amount, date } = req.body;

    const income = await Income.create({
        ...req.body,
      user: req.user._id,
    });

    await income.save();

    res.status(201).json({
      success: true,
      data: income,
    });
  } catch (error) {
    console.error('Error creating income:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating income',
    });
  }
};

// Get all incomes for a user
const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user._id }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: incomes,
    });
  } catch (error) {
    console.error('Error fetching incomes:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching incomes',
    });
  }
};

// Update income
const updateIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);

    if (!income) {
      return res.status(404).json({ success: false, message: 'Income not found' });
    }

    if (income.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    Object.assign(income, req.body);
    await income.save();

    res.status(200).json({ success: true, data: income });
  } catch (error) {
    console.error('Error updating income:', error);
    res.status(500).json({ success: false, message: 'Server error while updating income' });
  }
};

// Delete income
const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);

    if (!income) {
      return res.status(404).json({ success: false, message: 'Income not found' });
    }

    if (income.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await income.deleteOne();
    res.status(200).json({ success: true, message: 'Income deleted successfully' });
  } catch (error) {
    console.error('Error deleting income:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting income' });
  }
};

module.exports = {
  createIncome,
  getIncomes,
  updateIncome,
  deleteIncome,
};
