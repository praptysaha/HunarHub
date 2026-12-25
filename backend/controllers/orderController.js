
const Order = require('../models/Order');
const Product = require('../models/Product');

// Create New Order
const createOrder = async (req, res) => {
  try {
    const { productId, quantity, deliveryAddress } = req.body;

    if (!productId || !quantity || !deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product, quantity and delivery address.'
      });
    }

    const orderQuantity = Number(quantity);

    if (!Number.isInteger(orderQuantity) || orderQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a valid positive whole number.'
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isAvailable) {
      return res.status(404).json({
        success: false,
        message: 'Product is not available.'
      });
    }

    if (product.entrepreneur.toString() === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot order your own product.'
      });
    }

    if (product.quantity < orderQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Not enough product quantity available.'
      });
    }

    const totalPrice = product.price * orderQuantity;

    const order = await Order.create({
      customer: req.user.id,
      entrepreneur: product.entrepreneur,
      product: product._id,
      productName: product.name,
      quantity: orderQuantity,
      price: product.price,
      totalPrice,
      deliveryAddress: deliveryAddress.trim()
    });

    product.quantity -= orderQuantity;

    if (product.quantity === 0) {
      product.isAvailable = false;
    }

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to place order.',
      error: error.message
    });
  }
};


// Get Customer's Orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user.id
    })
      .populate('entrepreneur', 'name businessName location')
      .populate('product', 'image category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your orders.',
      error: error.message
    });
  }
};


// Get Entrepreneur's Orders
const getEntrepreneurOrders = async (req, res) => {
  try {
    if (req.user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can view these orders.'
      });
    }

    const orders = await Order.find({
      entrepreneur: req.user.id
    })
      .populate('customer', 'name email phone location')
      .populate('product', 'image category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch entrepreneur orders.',
      error: error.message
    });
  }
};


// Update Order Status
const updateOrderStatus = async (req, res) => {
  try {
    if (req.user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can update order status.'
      });
    }

    const { status } = req.body;

    const allowedStatuses = ['Accepted', 'Rejected', 'Completed'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.'
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      entrepreneur: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    if (order.status === 'Pending') {
      if (!['Accepted', 'Rejected'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Pending orders can only be accepted or rejected.'
        });
      }
    } else if (order.status === 'Accepted') {
      if (status !== 'Completed') {
        return res.status(400).json({
          success: false,
          message: 'Accepted orders can only be marked as completed.'
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'This order can no longer be updated.'
      });
    }

    order.status = status;
    await order.save();

    // Restore stock if an order is rejected
    if (status === 'Rejected') {
      await Product.findByIdAndUpdate(order.product, {
        $inc: { quantity: order.quantity },
        $set: { isAvailable: true }
      });
    }

    res.status(200).json({
      success: true,
      message: `Order ${status.toLowerCase()} successfully!`,
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update order status.',
      error: error.message
    });
  }
};


// Get Entrepreneur Earnings Overview
const getEntrepreneurEarnings = async (req, res) => {
  try {
    if (req.user.role !== 'entrepreneur') {
      return res.status(403).json({
        success: false,
        message: 'Only entrepreneurs can view earnings.'
      });
    }

    // Fetch only the logged-in entrepreneur's orders
    const orders = await Order.find({
      entrepreneur: req.user.id
    });

    const totalOrders = orders.length;

    const completedOrders = orders.filter(
      order => order.status === 'Completed'
    );

    const pendingOrders = orders.filter(
      order => order.status === 'Pending'
    );

    const acceptedOrders = orders.filter(
      order => order.status === 'Accepted'
    );

    // Calculate revenue from completed orders only
    const totalEarnings = completedOrders.reduce(
      (total, order) => total + order.totalPrice,
      0
    );

    res.status(200).json({
      success: true,
      earnings: {
        totalEarnings,
        totalOrders,
        completedOrders: completedOrders.length,
        pendingOrders: pendingOrders.length,
        acceptedOrders: acceptedOrders.length
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch earnings overview.',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getEntrepreneurOrders,
  updateOrderStatus,
  getEntrepreneurEarnings
};
