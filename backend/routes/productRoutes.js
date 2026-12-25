const express = require('express');
const router = express.Router();

const {
  addProduct,
  getMyProducts,
  getAllProducts,
  updateProduct,
  deleteProduct,
  getProductsByEntrepreneur
} = require('../controllers/productController');

const protect = require('../middleware/authMiddleware');
const upload = require('../config/multerConfig');

// Upload Product Image
router.post('/upload-image', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please select an image.'
    });
  }

  res.status(200).json({
    success: true,
    message: 'Product image uploaded successfully!',
    image: `/uploads/${req.file.filename}`
  });
});

// Browse All Available Products (Public)
router.get('/', getAllProducts);

// Add Product
router.post('/', protect, addProduct);

// Get My Products
router.get('/my-products', protect, getMyProducts);

// Get Products by Entrepreneur (Public)
router.get('/entrepreneur/:id', getProductsByEntrepreneur);

// Update Product
router.put('/:id', protect, updateProduct);

// Delete Product
router.delete('/:id', protect, deleteProduct);

module.exports = router;