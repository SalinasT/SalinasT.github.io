const mongoose = require('mongoose');
const readLine = require('readline');

const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = process.env.MONGODB_URL ||`mongodb://${host}/travlr`;

// Cover up creds before logging
const safeURI = dbURI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'); 

const mongooseOptions = {
    maxPoolSize: 10,                    // Up to 10 concurrent connections
    serverSelectionTimeoutMS: 5000,     // Fail if MongoDB is unreachable
    socketTimeoutMS: 45000,             // close after 45 secs
};

// Connect with retry logic
const connectWithRetry = async (retries = 5, delay = 1000) => {
    try {
        await mongoose.connect(dbURI, mongooseOptions);
    } catch (err) {
        if (retries === 0) {
            console.log("MongoDB connection failed", err.message);
            process.exit(1);
        }
        console.warn(`MongoDB connection failed. Retrying in ${delay}ms... (${retries} left)`);
        setTimeout(() => connectWithRetry(retries - 1, delay * 2), delay);
    }
}

// Monitor connection events
mongoose.connection.on('connected', () => {
    console.log(`Mongoose connected to ${safeURI}`);
});

mongoose.connection.on('error', (err) => {
    console.error('Mongoose connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});


if (process.platform === 'win32') {
    const rl = readLine.createInterface({
        input: process.stdin,
        output: process.stdout,
    });
    rl.on('SIGINT', () => process.emit('SIGINT'));
}


const gracefulShutdown = async (msg) => {
    try {
        await mongoose.connection.close();
        console.log(`Mongoose disconnected through ${msg}`);
    } catch (err) {
        console.error('Error during Mongoose shutdown:', err.message);
    }
};

process.once('SIGUSR2', async () => {
    await gracefulShutdown('nodemon restart');
    process.kill(process.pid, 'SIGUSR2');
});

process.on('SIGINT', async () => {
    await gracefulShutdown('app termination');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await gracefulShutdown('app shutdown');
    process.exit(0);
});


mongoose.set('sanitizeFilter', true);

connectWithRetry();

require('./travlr.js');
module.exports = mongoose;