
const express = require('express');
const router = express.Router();

const {
  createServiceRequest,
  getMyServiceRequests,
  getEntrepreneurServiceRequests,
  updateServiceRequestStatus
} = require('../controllers/serviceRequestController');

const protect = require('../middleware/authMiddleware');

// Customer: Create Service Request
router.post('/', protect, createServiceRequest);

// Customer: Get My Service Requests
router.get('/my-requests', protect, getMyServiceRequests);

// Entrepreneur: Get Incoming Service Requests
router.get('/entrepreneur-requests', protect, getEntrepreneurServiceRequests);

// Entrepreneur: Update Service Request Status
router.put('/:id/status', protect, updateServiceRequestStatus);

module.exports = router;
