const Budget = require('../models/Budget');

//create budget
const createBudget = async (req, res) => {
    try {
        const budget = await Budget.create({
            ...req.body,
            user: req.user._id }); // Associate budget with the authenticated user
            res.status(201).json({
            success: true,  
            data: budget
        });
    } catch (error) {
        console.error('Error creating budget:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while creating budget'
        });
    }
};

const getBudgets = async (req, res) => {
    try {
        const budgets = await Budget.find({ user: req.user._id }); // Fetch budgets for the authenticated user
        res.status(200).json({
            success: true,
            data: budgets
        });
    } catch (error) {
        console.error('Error fetching budgets:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while fetching budgets'     

        });
    }
}

const updateBudget = async (req, res) => {
    try {
        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        // Ensure budget belongs to the logged in user
        if (budget.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this budget'
            });
        }

        Object.assign(budget, req.body);
        await budget.save();

        res.status(200).json({
            success: true,
            data: budget
        });
    } catch (error) {
        console.error('Error updating budget:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while updating budget'
        });
    }
}

const deleteBudget = async (req, res) => {
    try {
        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        // Ensure budget belongs to the logged in user
        if (budget.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this budget'
            });
        }

        // ✅ Use findByIdAndDelete instead of .remove()
        await Budget.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Budget deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting budget:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while deleting budget'
        });
    }
};


module.exports = {
    createBudget,
    getBudgets,
    updateBudget,
    deleteBudget
}