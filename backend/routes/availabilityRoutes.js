const express = require('express');
const router = express.Router();

const {
  updateAvailability,
  getAvailability
} = require('../controllers/availabilityController');

const protect = require('../middleware/authMiddleware');

// Get Entrepreneur Availability
router.get('/', protect, getAvailability);

// Update Entrepreneur Availability
router.put('/', protect, updateAvailability);

module.exports = router;