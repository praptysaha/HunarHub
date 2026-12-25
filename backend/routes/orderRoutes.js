const express = require('express');
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getEntrepreneurOrders,
  updateOrderStatus,
  getEntrepreneurEarnings
} = require('../controllers/orderController');

const protect = require('../middleware/authMiddleware');

// Place New Order
router.post('/', protect, createOrder);

// Get Customer's Orders
router.get('/my-orders', protect, getMyOrders);

// Get Entrepreneur's Incoming Orders
router.get('/entrepreneur-orders', protect, getEntrepreneurOrders);

// Get Entrepreneur Earnings Overview
router.get('/entrepreneur-earnings', protect, getEntrepreneurEarnings);

// Update Order Status
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;