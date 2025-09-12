const mongoose = require('mongoose');
const {MONGODB_URI, PORT} = require('./utils/config');
const app = require('./app');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
});

// Set mongoose debug mode only in development
if (process.env.NODE_ENV === 'development') {
    mongoose.set('debug', true);
}

// Connect to MongoDB with better error handling
async function startServer() {
    try {
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        
        console.log("Connected to MongoDB!");

        const server = app.listen(PORT, () => {
            console.log(`Server is running @ http://localhost:${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV}`);
        });

        // Handle unhandled rejections
        process.on('unhandledRejection', (err) => {
            console.error('UNHANDLED REJECTION! 💥 Shutting down...');
            console.error(err.name, err.message);
            console.error('Stack:', err.stack);
            server.close(() => {
                process.exit(1);
            });
        });

        // Handle SIGTERM
        process.on('SIGTERM', () => {
            console.log('👋 SIGTERM RECEIVED. Shutting down gracefully');
            server.close(() => {
                console.log('💥 Process terminated!');
                mongoose.connection.close(false, () => {
                    process.exit(0);
                });
            });
        });

    } catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
}

startServer();

