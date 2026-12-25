
const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getEntrepreneurs,
  getEntrepreneurById
} = require('../controllers/authController');

const protect = require('../middleware/authMiddleware');

// Register
router.post('/register', registerUser);

// Login
router.post('/login', loginUser);

// Get User Profile
router.get('/profile', protect, getUserProfile);

// Update User Profile
router.put('/profile', protect, updateUserProfile);

// Get All Entrepreneurs
router.get('/entrepreneurs', protect, getEntrepreneurs);

// Get Single Entrepreneur Public Profile
router.get('/entrepreneurs/:id', getEntrepreneurById);

module.exports = router;
