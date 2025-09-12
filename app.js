//import and create an express applications
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

//import router
const authRoutes = require('./routes/authRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const errorhandler = require('./middleware/errorHandler');
const budgetRoutes = require('./routes/budgetRoutes');
const goalRoutes = require('./routes/goalRoutes');
const incomeRoutes = require('./routes/incomeRoutes');
const reportRoutes = require('./routes/reportRoutes');  
const { FRONTEND_URL } = require('./utils/config');
// const userRoutes = require('./routes/users')


//create an express applications
const app = express();



app.use(cors({
    origin: FRONTEND_URL || 'http://localhost:5174',
    credentials: true, // allow cookies to be sent with requests
    // methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    // allowedHeaders: ['Content-Type', 'Authorization']
}));

// Debug middleware to log requests
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Middleware for parsing JSON requests
app.use(express.json({ limit: '10mb'}));

//middleware to handle url encoded bodies
app.use(express.urlencoded({ extended: true }));

//middleware to parse cookies
app.use(cookieParser());



//Routes
app.use('/api/auth', authRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/expense', expenseRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/goals', goalRoutes);   
app.use('/api/report', reportRoutes); // Add report routes




//health check route
app.get('/api/health',(req,res) => {
    res.status(200).json({
        success : true,
        message: 'Api is running',
        timestamp: new Date().toISOString()
    });
});

//error handling middleware
app.use(errorhandler)
//handle 404 errors - this should be the last middleware
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

//export the app
module.exports = app;
