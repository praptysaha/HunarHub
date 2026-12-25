const User = require('../models/User');

// Update Entrepreneur Availability
const updateAvailability = async (req, res) => {
  try {
    const { isAvailable, workingDays, startTime, endTime } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can update availability.'
      });
    }

    if (isAvailable !== undefined && typeof isAvailable !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Availability must be true or false.'
      });
    }

    const validDays = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday'
    ];

    if (workingDays !== undefined) {
      if (
        !Array.isArray(workingDays) ||
        workingDays.some(day => !validDays.includes(day))
      ) {
        return res.status(400).json({
          success: false,
          message: 'Please provide valid working days.'
        });
      }
    }

    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (
      startTime !== undefined &&
      !timeRegex.test(startTime)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid start time format. Use HH:MM.'
      });
    }

    if (
      endTime !== undefined &&
      !timeRegex.test(endTime)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid end time format. Use HH:MM.'
      });
    }

    const finalStartTime = startTime ?? user.availability.startTime;
    const finalEndTime = endTime ?? user.availability.endTime;

    if (finalStartTime >= finalEndTime) {
      return res.status(400).json({
        success: false,
        message: 'End time must be later than start time.'
      });
    }

    if (isAvailable !== undefined) {
      user.availability.isAvailable = isAvailable;
    }

    if (workingDays !== undefined) {
      user.availability.workingDays = workingDays;
    }

    if (startTime !== undefined) {
      user.availability.startTime = startTime;
    }

    if (endTime !== undefined) {
      user.availability.endTime = endTime;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Availability updated successfully!',
      availability: user.availability
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update availability.',
      error: error.message
    });
  }
};

// Get Entrepreneur Availability
const getAvailability = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('role availability');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can access this feature.'
      });
    }

    res.status(200).json({
      success: true,
      availability: user.availability
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch availability.',
      error: error.message
    });
  }
};

module.exports = {
  updateAvailability,
  getAvailability
};