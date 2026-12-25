
const Complaint = require('../models/Complaint');

// Submit a Complaint
const createComplaint = async (req, res) => {
  try {
    const { againstUser, subject, category, description } = req.body;

    if (!subject || !category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Subject, category and description are required.'
      });
    }

    const complaint = await Complaint.create({
      complainant: req.user.id,
      againstUser: againstUser || null,
      subject,
      category,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to submit complaint.',
      error: error.message
    });
  }
};

// Get My Complaints
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      complainant: req.user.id
    })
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

module.exports = {
  createComplaint,
  getMyComplaints
};
