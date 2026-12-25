
const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');

// Create New Service Request (Customer)
const createServiceRequest = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can create service requests.'
      });
    }

    const {
      entrepreneurId,
      serviceName,
      description,
      location,
      preferredDate
    } = req.body;

    if (!entrepreneurId || !serviceName || !description || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required service details.'
      });
    }

    const customer = await User.findById(req.user.id);
    const entrepreneur = await User.findById(entrepreneurId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.'
      });
    }

    if (!entrepreneur || entrepreneur.role !== 'entrepreneur') {
      return res.status(404).json({
        success: false,
        message: 'Entrepreneur not found.'
      });
    }

    if (entrepreneur._id.toString() === customer._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request your own service.'
      });
    }

    const serviceRequest = await ServiceRequest.create({
      customer: customer._id,
      entrepreneur: entrepreneur._id,
      serviceName: serviceName.trim(),
      description: description.trim(),
      customerName: customer.name,
      customerPhone: customer.phone || '',
      location: location.trim(),
      preferredDate: preferredDate || null
    });

    res.status(201).json({
      success: true,
      message: 'Service request submitted successfully!',
      serviceRequest
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create service request.',
      error: error.message
    });
  }
};


// Get Customer's Service Requests
const getMyServiceRequests = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can view their service requests.'
      });
    }

    const requests = await ServiceRequest.find({
      customer: req.user.id
    })
      .populate('entrepreneur', 'name businessName phone location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your service requests.',
      error: error.message
    });
  }
};


// Get Entrepreneur's Incoming Service Requests
const getEntrepreneurServiceRequests = async (req, res) => {
  try {
    if (req.user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can view incoming requests.'
      });
    }

    const requests = await ServiceRequest.find({
      entrepreneur: req.user.id
    })
      .populate('customer', 'name email phone location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch incoming service requests.',
      error: error.message
    });
  }
};


// Update Service Request Status (Entrepreneur)
const updateServiceRequestStatus = async (req, res) => {
  try {
    if (req.user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can update request status.'
      });
    }

    const { status } = req.body;

    const allowedStatuses = ['Accepted', 'Rejected', 'Completed'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid service request status.'
      });
    }

    const request = await ServiceRequest.findOne({
      _id: req.params.id,
      entrepreneur: req.user.id
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found.'
      });
    }

    if (request.status === 'Pending') {
      if (!['Accepted', 'Rejected'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Pending requests can only be accepted or rejected.'
        });
      }
    } else if (request.status === 'Accepted') {
      if (status !== 'Completed') {
        return res.status(400).json({
          success: false,
          message: 'Accepted requests can only be marked as completed.'
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'This service request can no longer be updated.'
      });
    }

    request.status = status;
    await request.save();

    res.status(200).json({
      success: true,
      message: `Service request ${status.toLowerCase()} successfully!`,
      request
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update service request status.',
      error: error.message
    });
  }
};


module.exports = {
  createServiceRequest,
  getMyServiceRequests,
  getEntrepreneurServiceRequests,
  updateServiceRequestStatus
};
