
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  );
};

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, location, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
      });
    }

    const allowedRoles = ['customer', 'entrepreneur'];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration role.'
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      location,
      role: role || 'customer'
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Registration failed.',
      error: error.message
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Login failed.',
      error: error.message
    });
  }
};

// Get User Profile
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    return res.json({
      success: true,
      user
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch profile.',
      error: error.message
    });
  }
};

// Update User Profile
const updateUserProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      businessName,
      businessDescription,
      skills,
      services
    } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (location !== undefined) user.location = location;

    if (user.role === 'entrepreneur') {
      if (businessName !== undefined) user.businessName = businessName;
      if (businessDescription !== undefined) user.businessDescription = businessDescription;
      if (skills !== undefined) user.skills = skills;
      if (services !== undefined) user.services = services;
    }

    const updatedUser = await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        location: updatedUser.location,
        role: updatedUser.role,
        businessName: updatedUser.businessName,
        businessDescription: updatedUser.businessDescription,
        skills: updatedUser.skills,
        services: updatedUser.services,
        profileImage: updatedUser.profileImage
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Profile update failed.',
      error: error.message
    });
  }
};

// Get All Entrepreneurs (Customer Marketplace)
const getEntrepreneurs = async (req, res) => {
  try {
    const entrepreneurs = await User.find({
      role: 'entrepreneur'
    }).select(
      'name email phone location businessName businessDescription skills services profileImage isVerified availability'
    ).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: entrepreneurs.length,
      entrepreneurs
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch entrepreneurs.',
      error: error.message
    });
  }
};

// Get Single Entrepreneur Public Profile
const getEntrepreneurById = async (req, res) => {
  try {
    const entrepreneur = await User.findOne({
      _id: req.params.id,
      role: 'entrepreneur'
    }).select(
      'name email phone location businessName businessDescription skills services profileImage isVerified availability createdAt'
    );

    if (!entrepreneur) {
      return res.status(404).json({
        success: false,
        message: 'Entrepreneur profile not found.'
      });
    }

    return res.status(200).json({
      success: true,
      entrepreneur
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch entrepreneur profile.',
      error: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getEntrepreneurs,
  getEntrepreneurById
};
