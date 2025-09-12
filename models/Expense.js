const mongoose = require("mongoose");
const User = require("./User");

const expenseSchema = new mongoose.Schema ({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    title: {
        type: String,
        required: [true, 'Please provide a description'],           
        trim: true,
        maxlength: [500, 'Description cannot be more than 500 characters']
    },

    amount: {
        type: Number,
        required: [true, 'Please provide the amount'],
        min: [0, 'Amount cannot be negative']   
    },


    date: {
        type: Date,
        default: Date.now
    },
    
    category: {
        type: String,
        required: [true, 'Please provide the category'],
        default: 'General',
    },
    type: {
        type: String,
        enum: ["income", "expense"],
        default: "expense"
    },
    recurring: {
        type: Boolean,  
        default: false
    },

}, {timestamps: true});

module.exports = mongoose.model('Expense', expenseSchema);