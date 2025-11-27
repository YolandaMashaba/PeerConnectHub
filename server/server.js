const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route files
const auth = require('./routes/auth');

// Mount routers
app.use('/api/auth', auth);

// Debug route to see all users (remove in production)
app.get('/api/debug-users', async (req, res) => {
  try {
    const User = require('./models/User');
    const users = await User.find();
    
    console.log('🔧 Total users in database:', users.length);
    
    const userData = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      password: user.password, // This will show the hashed password
      course: user.course,
      year: user.year,
      createdAt: user.createdAt
    }));
    
    res.json({
      success: true,
      count: users.length,
      data: userData
    });
  } catch (error) {
    console.error('❌ Debug users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected successfully!'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

// Test route
app.get('/api', (req, res) => {
  res.json({ 
    success: true,
    message: '🚀 PeerConnect Hub API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
  
  res.json({ 
    status: 'OK',
    service: 'PeerConnect Hub API',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Database status route (for testing)
app.get('/api/db-status', (req, res) => {
  res.json({
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host,
    name: mongoose.connection.name
  });
});

// Handle undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'production' ? {} : error.message
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('🌈 PeerConnect Hub Backend');
  console.log('🚀 Server started successfully!');
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📚 API URL: http://localhost:${PORT}/api`);
  console.log(`❤️ Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🗄️ DB Status: http://localhost:${PORT}/api/db-status`);
});