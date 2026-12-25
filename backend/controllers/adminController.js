
const Order = require('../models/Order');
const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');
const Product = require('../models/Product');
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const Review = require('../models/Review');

// Get All Entrepreneurs for Admin
const getAllEntrepreneurs = async (req, res) => {
  try {
    const entrepreneurs = await User.find({
      role: 'entrepreneur'
    })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: entrepreneurs.length,
      entrepreneurs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch entrepreneurs.',
      error: error.message
    });
  }
};

// Get Pending Entrepreneurs
const getPendingEntrepreneurs = async (req, res) => {
  try {
    const entrepreneurs = await User.find({
      role: 'entrepreneur',
      verificationStatus: 'pending'
    })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: entrepreneurs.length,
      entrepreneurs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending entrepreneurs.',
      error: error.message
    });
  }
};

// Approve Entrepreneur
const approveEntrepreneur = async (req, res) => {
  try {
    const entrepreneur = await User.findOne({
      _id: req.params.id,
      role: 'entrepreneur'
    });

    if (!entrepreneur) {
      return res.status(404).json({
        success: false,
        message: 'Entrepreneur not found.'
      });
    }

    if (entrepreneur.verificationStatus === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'Rejected entrepreneur cannot be approved directly.'
      });
    }

    entrepreneur.isVerified = true;
    entrepreneur.verificationStatus = 'approved';

    await entrepreneur.save();

    res.status(200).json({
      success: true,
      message: 'Entrepreneur approved successfully!',
      entrepreneur
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to approve entrepreneur.',
      error: error.message
    });
  }
};

// Reject Entrepreneur
const rejectEntrepreneur = async (req, res) => {
  try {
    const entrepreneur = await User.findOne({
      _id: req.params.id,
      role: 'entrepreneur'
    });

    if (!entrepreneur) {
      return res.status(404).json({
        success: false,
        message: 'Entrepreneur not found.'
      });
    }

    if (entrepreneur.verificationStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending entrepreneurs can be rejected.'
      });
    }

    entrepreneur.isVerified = false;
    entrepreneur.verificationStatus = 'rejected';

    await entrepreneur.save();

    res.status(200).json({
      success: true,
      message: 'Entrepreneur rejected successfully!'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reject entrepreneur.',
      error: error.message
    });
  }
};

// Get All Products for Admin
const getAllProductsForAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('entrepreneur', 'name email businessName location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch all products.',
      error: error.message
    });
  }
};

// Delete Product by Admin
const deleteProductByAdmin = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully by Admin!'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product.',
      error: error.message
    });
  }
};

// Get All Orders for Admin
const getAllOrdersForAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .populate('entrepreneur', 'name email businessName location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch all orders.',
      error: error.message
    });
  }
};

// Get All Service Requests for Admin
const getAllServiceRequestsForAdmin = async (req, res) => {
  try {
    const requests = await ServiceRequest.find()
      .populate('customer', 'name email phone')
      .populate('entrepreneur', 'name email businessName location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch all service requests.',
      error: error.message
    });
  }
};


// Get All Complaints for Admin
const getAllComplaintsForAdmin = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('complainant', 'name email phone role')
      .populate('againstUser', 'name email businessName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch complaints.',
      error: error.message
    });
  }
};

// Update Complaint Status and Admin Response
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminResponse } = req.body;

    const allowedStatuses = [
      'Pending',
      'In Review',
      'Resolved',
      'Rejected'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint status.'
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    complaint.status = status;

    if (adminResponse !== undefined) {
      complaint.adminResponse = adminResponse;
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update complaint.',
      error: error.message
    });
  }
};

// Get Platform Analytics for Admin
const getPlatformAnalytics = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalEntrepreneurs,
      totalAdmins,
      approvedEntrepreneurs,
      pendingEntrepreneurs,
      rejectedEntrepreneurs,
      totalProducts,
      totalCategories,
      totalOrders,
      pendingOrders,
      acceptedOrders,
      completedOrders,
      rejectedOrders,
      cancelledOrders,
      totalServiceRequests,
      pendingServiceRequests,
      acceptedServiceRequests,
      completedServiceRequests,
      rejectedServiceRequests,
      totalComplaints,
      pendingComplaints,
      inReviewComplaints,
      resolvedComplaints,
      rejectedComplaints,
      totalReviews,
      ratingStats,
      salesStats
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'entrepreneur' }),
      User.countDocuments({ role: 'admin' }),

      User.countDocuments({
        role: 'entrepreneur',
        verificationStatus: 'approved'
      }),
      User.countDocuments({
        role: 'entrepreneur',
        verificationStatus: 'pending'
      }),
      User.countDocuments({
        role: 'entrepreneur',
        verificationStatus: 'rejected'
      }),

      Product.countDocuments(),
      Category.countDocuments(),

      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ status: 'Accepted' }),
      Order.countDocuments({ status: 'Completed' }),
      Order.countDocuments({ status: 'Rejected' }),
      Order.countDocuments({ status: 'Cancelled' }),

      ServiceRequest.countDocuments(),
      ServiceRequest.countDocuments({ status: 'Pending' }),
      ServiceRequest.countDocuments({ status: 'Accepted' }),
      ServiceRequest.countDocuments({ status: 'Completed' }),
      ServiceRequest.countDocuments({ status: 'Rejected' }),

      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: 'In Review' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ status: 'Rejected' }),

      Review.countDocuments(),

      Review.aggregate([
        {
          $group: {
            _id: '$rating',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { _id: -1 }
        }
      ]),

      Order.aggregate([
        {
          $match: { status: 'Completed' }
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$totalPrice' }
          }
        }
      ])
    ]);

    const averageRating = await Review.aggregate([
      {
        $group: {
          _id: null,
          average: { $avg: '$rating' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        users: {
          total: totalUsers,
          customers: totalCustomers,
          entrepreneurs: totalEntrepreneurs,
          admins: totalAdmins
        },
        verification: {
          approved: approvedEntrepreneurs,
          pending: pendingEntrepreneurs,
          rejected: rejectedEntrepreneurs
        },
        products: {
          total: totalProducts,
          categories: totalCategories
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          accepted: acceptedOrders,
          completed: completedOrders,
          rejected: rejectedOrders,
          cancelled: cancelledOrders
        },
        sales: {
          totalCompletedSales: salesStats[0]?.totalSales || 0
        },
        serviceRequests: {
          total: totalServiceRequests,
          pending: pendingServiceRequests,
          accepted: acceptedServiceRequests,
          completed: completedServiceRequests,
          rejected: rejectedServiceRequests
        },
        complaints: {
          total: totalComplaints,
          pending: pendingComplaints,
          inReview: inReviewComplaints,
          resolved: resolvedComplaints,
          rejected: rejectedComplaints
        },
        reviews: {
          total: totalReviews,
          averageRating: averageRating[0]?.average
            ? Number(averageRating[0].average.toFixed(2))
            : 0,
          ratingDistribution: ratingStats.map((item) => ({
            rating: item._id,
            count: item.count
          }))
        }
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch platform analytics.',
      error: error.message
    });
  }
};

module.exports = {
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
};
