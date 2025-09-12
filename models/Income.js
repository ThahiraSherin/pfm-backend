const mongoose = require('mongoose');
const User = require('./User');

const incomeSchema = new mongoose.Schema (
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        source: {
            type: String,
            required: [true, 'Income source is required'], // e.g., Salary, Business, Freelance
            trim: true,
        },
        amount: {
            type: Number,
            required: [true, 'Amount is required'],
            min: [0, 'Amount cannot be negative'],
        },
        date: {
            type: Date,
            default: Date.now,
        },
        }, { timestamps: true }
);

module.exports = mongoose.model('Income', incomeSchema);