const { NODE_ENV } = require("../utils/config");

const errorhandler = (err, req, res, next) => {
    let error = {...err};

    error.message = err.message;

    console.log('Error:',error);

    //mongoose bad object Id error
    if(err.name === 'CastError') {
        const message = `Resource not found with id of ${err.value}`;
        error = { message, statusCode: 404 };
    }

    //Mongoose duplicate key error
    if(err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = { message, statusCode:400 };
    }

    //Mongoose validation error
    if(err.name === 'ValidationError') {
        const message = Object.values( err.errors ).map(val => val.message).join(',');
        error = { message, statusCode: 400 };
    }
    

    //JWT errors 
    if(err.name === 'JsonWebTokenError') {
        const message = 'Invalid Token';
        error = {message, statusCode: 400 };    
    }

    if(err.name === 'TokenExpiredError') {
        const message = 'Token Expired';
        error = { message, statusCode: 400 };
    }

    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Server Error',
        ...(NODE_ENV === 'development' ? { stack: err.stack } : {})
    });

};

module.exports = errorhandler;