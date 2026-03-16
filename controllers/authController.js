const User = require('../models/User');
const bcrypt = require('bcrypt');

// @desc    Show login page
// @route   GET /login
exports.getLogin = (req, res) => {
  // If already logged in, redirect to appropriate page
  if (req.session.user) {
    return req.session.user.role === 'admin' ? res.redirect('/admin') : res.redirect('/');
  }
  res.render('auth/login', { 
    error: req.flash('error'),
    success: req.flash('success'),
    email: '' 
  });
};

// @desc    Handle login
// @route   POST /login
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    req.flash('error', 'Please provide both email and password');
    return res.render('auth/login', {
      error: req.flash('error'),
      success: '',
      email
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error', 'Invalid credentials');
      return res.render('auth/login', {
        error: req.flash('error'),
        success: '',
        email
      });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      req.flash('error', 'Invalid credentials');
      return res.render('auth/login', {
        error: req.flash('error'),
        success: '',
        email
      });
    }

    // Only allow admin users to log in
    if (user.role !== 'admin') {
      req.flash('error', 'Access denied. Only admins can log in.');
      return res.render('auth/login', {
        error: req.flash('error'),
        success: '',
        email
      });
    }

    // Set session
    req.session.user = {
      id: user._id,
      name: user.name,
      role: user.role
    };

    req.flash('success', 'Logged in successfully!');
    res.redirect('/admin');
  } catch (err) {
    console.error('Login error:', err);
    req.flash('error', 'Login failed. Please try again.');
    res.render('auth/login', {
      error: req.flash('error'),
      success: '',
      email
    });
  }
};

// @desc    Logout user
// @route   GET /logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
    }
    res.redirect('/');
  });
};