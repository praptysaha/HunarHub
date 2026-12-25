
const Category = require('../models/Category');
const Product = require('../models/Product');

// Get All Categories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories.',
      error: error.message
    });
  }
};

// Add New Category (Admin)
const addCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.'
      });
    }

    const existingCategory = await Category.findOne({
      name: { $regex: `^${name}$`, $options: 'i' }
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'This category already exists.'
      });
    }

    const category = await Category.create({ name });

    res.status(201).json({
      success: true,
      message: 'Category added successfully!',
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add category.',
      error: error.message
    });
  }
};

// Delete Category (Admin)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.'
      });
    }

    const productsUsingCategory = await Product.countDocuments({
      category: category.name
    });

    if (productsUsingCategory > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete this category. ${productsUsingCategory} product(s) are using it.`
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete category.',
      error: error.message
    });
  }
};

module.exports = {
  getAllCategories,
  addCategory,
  deleteCategory
};
