const express = require('express');
const router = express.Router();

const {
  getAllEntrepreneurs,
  getPendingEntrepreneurs,
  approveEntrepreneur,
  rejectEntrepreneur,
  getAllProductsForAdmin,
  deleteProductByAdmin,
  getAllOrdersForAdmin,
  getAllServiceRequestsForAdmin,
  getAllComplaintsForAdmin,
  updateComplaintStatus,
  getPlatformAnalytics
} = require('../controllers/adminController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// Admin authentication
router.use(protect, adminOnly);

// Get Platform Analytics for Admin
router.get('/analytics', getPlatformAnalytics);

// Get all entrepreneurs
router.get('/entrepreneurs', getAllEntrepreneurs);

// Get pending entrepreneurs
router.get('/entrepreneurs/pending', getPendingEntrepreneurs);

// Approve entrepreneur
router.put('/entrepreneurs/:id/approve', approveEntrepreneur);

// Reject entrepreneur
router.put('/entrepreneurs/:id/reject', rejectEntrepreneur);

// Get all products for Admin
router.get('/products', getAllProductsForAdmin);

// Delete product by Admin
router.delete('/products/:id', deleteProductByAdmin);

// Get all Orders for Admin
router.get('/orders', getAllOrdersForAdmin);

// Get all Service Requests for Admin
router.get('/service-requests', getAllServiceRequestsForAdmin);

// Get all Complaints for Admin
router.get('/complaints', getAllComplaintsForAdmin);

// Update Complaint Status
router.put('/complaints/:id', updateComplaintStatus);

module.exports = router;