
const express = require('express');
const router = express.Router();

const {
  getAllCategories,
  addCategory,
  deleteCategory
} = require('../controllers/categoryController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public: Get all categories
router.get('/', getAllCategories);

// Admin: Add category
router.post('/', protect, adminOnly, addCategory);

// Admin: Delete category
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;
