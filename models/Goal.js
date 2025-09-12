const mongoose = require("mongoose");
const User = require("./User");

const goalSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }, 
    title: { 
        type: String, 
        required: [true, 'Please provide a title for the goal'],
        trim: true,
    },
    targetAmount: {
        type: Number,
        required: [true, 'Please provide a target amount for the goal'],
        min: [0, 'Target amount cannot be negative']
    },
    savedAmount: {
        type: Number,
        default: 0,
        min: [0, 'Saved amount cannot be negative']     
    },
    deadline: {
        type: Date,
        required: [true, 'Please provide a deadline for the goal']
    },
}, {timestamps: true});

module.exports = mongoose.model('Goal', goalSchema);