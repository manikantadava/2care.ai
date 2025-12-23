require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase } = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/vitals', require('./routes/vitals'));
app.use('/api/sharing', require('./routes/sharing'));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Health Wallet API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
});

// Initialize database and start server
const PORT = process.env.PORT || 5000;

initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`\n🏥 Health Wallet Backend Server`);
            console.log(`✅ Server running on http://localhost:${PORT}`);
            console.log(`✅ Database initialized successfully`);
            console.log(`\n📡 API Endpoints:`);
            console.log(`   - POST /api/auth/register`);
            console.log(`   - POST /api/auth/login`);
            console.log(`   - GET  /api/auth/me`);
            console.log(`   - POST /api/reports/upload`);
            console.log(`   - GET  /api/reports`);
            console.log(`   - POST /api/vitals`);
            console.log(`   - GET  /api/vitals/trends`);
            console.log(`   - POST /api/sharing/grant`);
            console.log(`\n`);
        });
    })
    .catch((err) => {
        console.error('Failed to initialize database:', err);
        process.exit(1);
    });

module.exports = app;
