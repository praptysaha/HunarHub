
const Product = require('../models/Product');
const User = require('../models/User');

// Add New Product
const addProduct = async (req, res) => {
  try {
    const { name, description, category, price, quantity, image } = req.body;

    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required product details.'
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid product price.'
      });
    }

    if (
      quantity !== undefined &&
      (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid product quantity.'
      });
    }

    const product = await Product.create({
      entrepreneur: req.user.id,
      name,
      description,
      category,
      price: Number(price),
      quantity: quantity === undefined ? 1 : Number(quantity),
      image: image || ''
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully!',
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add product.',
      error: error.message
    });
  }
};

// Get Entrepreneur Products
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({
      entrepreneur: req.user.id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products.',
      error: error.message
    });
  }
};

// Get All Available Products for Customers
const getAllProducts = async (req, res) => {
  try {
    const { search, category, location, minPrice, maxPrice } = req.query;

    const filter = {
      isAvailable: true,
      quantity: { $gt: 0 }
    };

    // Category Filter
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Product Name Search
    if (search && search.trim()) {
      filter.name = {
        $regex: search.trim(),
        $options: 'i'
      };
    }

    // Minimum and Maximum Price Filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter = {};

      if (minPrice !== undefined && minPrice !== '') {
        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid minimum price.'
          });
        }

        priceFilter.$gte = minimum;
      }

      if (maxPrice !== undefined && maxPrice !== '') {
        const maximum = Number(maxPrice);

        if (!Number.isFinite(maximum) || maximum < 0) {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid maximum price.'
          });
        }

        priceFilter.$lte = maximum;
      }

      if (
        priceFilter.$gte !== undefined &&
        priceFilter.$lte !== undefined &&
        priceFilter.$gte > priceFilter.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: 'Minimum price cannot be greater than maximum price.'
        });
      }

      filter.price = priceFilter;
    }

    // Location Filter
    if (location && location.trim()) {
      const entrepreneurs = await User.find({
        role: 'entrepreneur',
        location: {
          $regex: location.trim(),
          $options: 'i'
        }
      }).select('_id');

      const entrepreneurIds = entrepreneurs.map(user => user._id);

      filter.entrepreneur = {
        $in: entrepreneurIds
      };
    }

    const products = await Product.find(filter)
      .populate('entrepreneur', 'name businessName location')
      .sort({ createdAt: -1 });

    res.json({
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

// Update Product
const updateProduct = async (req, res) => {
  try {
    const { name, description, category, price, quantity, image, isAvailable } = req.body;

    const product = await Product.findOne({
      _id: req.params.id,
      entrepreneur: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid product price.'
      });
    }

    if (quantity !== undefined && (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid product quantity.'
      });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (quantity !== undefined) product.quantity = Number(quantity);
    if (image !== undefined) product.image = image;
    if (isAvailable !== undefined) product.isAvailable = isAvailable;

    await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully!',
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Product update failed.',
      error: error.message
    });
  }
};

// Delete Product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      entrepreneur: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Product deletion failed.',
      error: error.message
    });
  }
};

// Get Products by Entrepreneur ID
const getProductsByEntrepreneur = async (req, res) => {
  try {
    const products = await Product.find({
      entrepreneur: req.params.id,
      isAvailable: true,
      quantity: { $gt: 0 }
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch entrepreneur products.',
      error: error.message
    });
  }
};

module.exports = {
  addProduct,
  getMyProducts,
  getAllProducts,
  updateProduct,
  deleteProduct,
  getProductsByEntrepreneur
};
