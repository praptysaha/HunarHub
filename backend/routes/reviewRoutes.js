const express = require('express');
const router = express.Router();

const {
  createReview,
  getProductReviews,
  getMyReviews
} = require('../controllers/reviewController');

const protect = require('../middleware/authMiddleware');

// Submit a Product Review
router.post('/', protect, createReview);

// Get Reviews Submitted by Logged-in Customer
router.get('/my-reviews', protect, getMyReviews);

// Get Reviews for a Product
router.get('/product/:productId', getProductReviews);

module.exports = router;