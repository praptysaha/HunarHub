
const express = require('express');
const router = express.Router();

const {
  createComplaint,
  getMyComplaints
} = require('../controllers/complaintController');

const protect = require('../middleware/authMiddleware');

// Customer / Entrepreneur: Submit Complaint
router.post('/', protect, createComplaint);

// Customer / Entrepreneur: Get My Complaints
router.get('/my-complaints', protect, getMyComplaints);

module.exports = router;
 