const Goal = require('../models/Goal');
const { validationResult } = require('express-validator');

const createGoal = async (req, res) => {
    try {
        console.log('Request body:', req.body);
        console.log('User:', req.user);
        const goal = await Goal.create({
            ...req.body,
            user: req.user._id // Associate goal with the authenticated user
        });
            res.status(201).json({ 
                success: true,
                data: goal
             });   
            
    } catch (error) {
        console.error('Error creating goal:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while creating goal'
        });
    }
};

const getGoals = async (req, res) => {
    try {
        const goals = await Goal.find({ user: req.user._id }); // Fetch goals for the authenticated user
        res.status(200).json({ 
            success: true,
            data: goals
         });
    } catch (error) {
        console.error('Error fetching goals:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while fetching goals'
        });
    }
};


const updateGoal = async (req, res) => {
    try {
        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Goal not found'
            });
        }

        // Ensure goal belongs to the logged in user
        if (goal.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this goal'
            });
        }

        Object.assign(goal, req.body);
        await goal.save();

        res.status(200).json({
            success: true,
            data: goal
        });
    } catch (error) {
        console.error('Error updating goal:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while updating goal'
        });
    }
};

const deleteGoal = async (req, res) => {
    try {
        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Goal not found'
            });
        }

        // Ensure goal belongs to the logged in user
        if (goal.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this goal'
            });
        }

        await Goal.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Goal deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting goal:', error);       
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while deleting goal'
        });
    }
}

//  Export the controller functions
module.exports = {
    createGoal,
    getGoals,
    updateGoal,
    deleteGoal
}