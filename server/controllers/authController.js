const User = require('../models/User');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    console.log('🔧 Registration attempt for:', req.body.email);
    
    const { name, email, password, course, year } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    console.log('🔧 Creating new user...');
    
    // Create user
    const user = await User.create({
      name,
      email,
      password,
      course,
      year
    });

    console.log('🔧 User created, generating token...');
    
    // Create token
    const token = user.getSignedJwtToken();

    console.log('✅ Registration successful for:', email);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        course: user.course,
        year: user.year,
        role: user.role,
        progress: user.progress
      }
    });
  } catch (error) {
    console.error('❌ Registration error details:');
    console.error('🔧 Error name:', error.name);
    console.error('🔧 Error message:', error.message);
    console.error('🔧 Error stack:', error.stack);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    console.log('🔧 Login attempt for:', req.body.email);
    
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password'
      });
    }

    console.log('🔧 Looking for user in database...');
    
    // Check for user (include password for comparison)
    const user = await User.findOne({ email }).select('+password');
    console.log('🔧 User found:', user ? `Yes (${user.email})` : 'No');

    if (!user) {
      console.log('❌ No user found with email:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('🔧 Checking password match...');
    
    // Check if password matches
    const isMatch = await user.matchPassword(password);
    console.log('🔧 Password match:', isMatch);

    if (!isMatch) {
      console.log('❌ Password does not match');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('🔧 Generating token...');
    
    // Create token
    const token = user.getSignedJwtToken();
    console.log('🔧 Token generated successfully');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        course: user.course,
        year: user.year,
        role: user.role,
        progress: user.progress
      }
    });
    
    console.log('✅ Login successful for:', email);
    
  } catch (error) {
    console.error('❌ Login error details:');
    console.error('🔧 Error name:', error.name);
    console.error('🔧 Error message:', error.message);
    console.error('🔧 Error stack:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};