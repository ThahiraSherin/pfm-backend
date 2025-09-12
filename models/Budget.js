const mongoose = require('mongoose');
const User = require('./User');

const budgetSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true  
    },
    totalBudget: {
        type: Number,
        required: [true, 'Please provide a total budget'],
        min: [0, 'Total budget cannot be negative']         
    },
    category: {
        type: String,
        required: [true, 'Please provide a category'], // e.g., 'Food', 'Transport'
        trim: true
    },
    limit: {
        type: Number,
        required: [true, 'Please provide a budget limit'],
        min: [0, 'Budget limit cannot be negative']
    },
    spent: {
        type: Number,   
        default: 0,
        min: [0, 'Spent amount cannot be negative']
    },
    period: {
        type: String,   
        enum: ['monthly', 'yearly'],
        default: 'monthly',
        required: [true, 'Please specify the budget period']
    },
 }, {timestamps: true});
 
 
 module.exports = mongoose.model('Budget', budgetSchema);