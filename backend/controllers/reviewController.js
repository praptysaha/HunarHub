const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');

// Create Product Review
const createReview = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can submit reviews.'
      });
    }

    const { orderId, rating, comment } = req.body;

    if (!orderId || rating === undefined || !comment?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide order, rating and review.'
      });
    }

    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.'
      });
    }

    if (comment.trim().length < 5 || comment.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Review must contain 5 to 1000 characters.'
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      customer: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    if (order.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'You can review only completed orders.'
      });
    }

    const existingReview = await Review.findOne({ order: order._id });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this order.'
      });
    }

    const product = await Product.findById(order.product);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const review = await Review.create({
      customer: req.user.id,
      entrepreneur: order.entrepreneur,
      product: order.product,
      order: order._id,
      rating: numericRating,
      comment: comment.trim()
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      review
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this order.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to submit review.',
      error: error.message
    });
  }
};

// Get Reviews for a Product
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId
    })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? Number(
          (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            totalReviews
          ).toFixed(1)
        )
      : 0;

    res.status(200).json({
      success: true,
      count: totalReviews,
      averageRating,
      reviews
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product reviews.',
      error: error.message
    });
  }
};

// Get Reviews Submitted by Logged-in Customer
const getMyReviews = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can access their reviews.'
      });
    }

    const reviews = await Review.find({
      customer: req.user.id
    }).select('order');

    const reviewedOrderIds = reviews.map((review) =>
      review.order.toString()
    );

    res.status(200).json({
      success: true,
      reviewedOrderIds
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your reviews.',
      error: error.message
    });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  getMyReviews
};