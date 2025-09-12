const { validationResult } = require('express-validator');
const Expense = require('../models/Expense');
const User = require('../models/User');

/**
 * @desc List expenses (with optional filters: date range, category, type)
 * @route GET /api/expenses
 * @access Private
 */


const list = async (req, res) => {
    try {
        // Extract query parameters for filtering
        const { start, end, category, type } = req.query;

        // Build query object
        const q = { user: req.user._id }; // Filter by authenticated user

        if (type) q.type = type; // Filter by type if provided
        if (category) q.category = category;    // Filter by category if provided

        // Handle date range filtering
        // start and end should be in ISO format (YYYY-MM-DD)
        if (start || end) {
            q.date = {};
            if (start) q.date.$gte = new Date(start);
            if (end) q.date.$lte = new Date(end);
        }
        // Validate query parameters
        const items = await Expense.find(q).sort({date: -1}); // Sort by date descending
        res.json({
            success: true,
            count: items.length,
        items
        });
    }catch (error) {
        console.error('Error fetching expenses:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching expenses'
        });
    }

}


/**
 * @desc Create new expense
 * @route POST /api/expenses
 * @access Private
 */

const createExpense = async (req, res) => {
    try {
        console.log('Create expense request received:', req.user);
        
        // 1. Validate request body
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('Validation errors:', errors.array());
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

        // 2. Ensure user is available from middleware
        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: User not found",
            });
        }

        // 3. Create expense linked to logged-in user
        const expense = new Expense({
            title: req.body.title,
            amount: req.body.amount,
            category: req.body.category || 'General', // Default category if not provided
            date: req.body.date || Date.now(),
            recurring: req.body.recurring || false,
            user: req.user._id, // Note the capital u in User to match the schema
        });

        console.log('Attempting to save expense:', expense);
        await expense.save();
        console.log("Expense saved, sending response:", expense);

        res.status(201).json({
            success: true,
            message: "Expense created successfully",
            expense,
        });
        console.log("Expense saved, sending response:", expense);

    } catch (error) {
        console.error("Error creating expense:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Server error while creating expense",
            error: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};


// @desc    Get all expenses of logged-in user
// @route   GET /api/expenses
// @access  Private

const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.find({ user: req.user.User }).sort({ date: -1 });
        res.status(200).json({
            success: true,
            count: expenses.length,
            data: expenses
        });
    } catch (error) {
        console.error('Error fetching expenses:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching expenses'
        });
    }
}
/**
 * @desc Update expense
 * @route PUT /api/expenses/:id
 * @access Private
 */

const updateExpense = async (req, res) => {
    try {
        console.log('Update expense request received:', { id: req.params.id, updates: req.body });

        // Validate the ID format
        if (!req.params.id || !req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid expense ID format. Please provide a valid MongoDB ObjectId'
            });
        }

        // Validate request body
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('Validation errors:', errors.array());
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        // Find the expense first
        let expense = await Expense.findById(req.params.id);
        console.log('Found expense:', expense);

        if (!expense) {
            return res.status(404).json({   
                success: false,
                message: 'Expense not found'
            }); 
        }

        // Ensure expense belongs to the logged in user
        if (expense.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this expense'
            });
        }   

        // Update the expense
        expense = await Expense.findByIdAndUpdate(
            req.params.id,
            { ...req.body }, // Fixed typo from req.bady to req.body
            { 
                new: true,
                runValidators: true 
            }
        );

        console.log('Updated expense:', expense);

        res.status(200).json({
            success: true,
            message: 'Expense updated successfully',
            expense: expense
        });
                
    } catch (error) {
        console.error('Error updating expense:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while updating expense',
            error: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
}

/**
 * @desc Delete expense
 * @route DELETE /api/expenses/:id
 * @access Private
 */

const deleteExpense = async (req, res) => {
   try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to delete this expense",
      });
    }

    await expense.deleteOne();

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting expense:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting expense",
    });
  }
};

// @desc    Get expenses grouped by category
// @route   GET /api/expenses/category-summary
// @access  Private
const getCategorySummary = async (req, res) => {
  try {
    const summary = await Expense.aggregate([
      {
        $match: { user: req.user._id } // filter only logged in user’s expenses
      },
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
          expenses: {
            $push: {
              title: "$title",
              amount: "$amount",
              date: "$date"
            }
          }
        }
      },
      {
        $sort: { totalAmount: -1 } // highest spending first
      }
    ]);

    res.status(200).json({
      success: true,
      count: summary.length,
      data: summary
    });
  } catch (error) {
    console.error("Error fetching category summary:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching category summary"
    });
  }
};

module.exports = {
    list,
    createExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
    getCategorySummary,
}