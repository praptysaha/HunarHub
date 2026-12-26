
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import BusinessProfile from './BusinessProfile';
import './BrowseProducts.css';

function BrowseProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSummary, setReviewSummary] = useState({
    averageRating: 0,
    count: 0
  });
  const [selectedBusiness, setSelectedBusiness] = useState(null);

  const categories = [
    'All',
    'Pottery',
    'Handicrafts',
    'Clothing',
    'Jewellery',
    'Home Decor',
    'Other'
  ];

  const totalPrice = selectedProduct
    ? selectedProduct.price * Number(orderQuantity)
    : 0;

  // Fetch All Products with Advanced Filters
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Validate price range
        if (
          minPrice !== '' &&
          maxPrice !== '' &&
          Number(minPrice) > Number(maxPrice)
        ) {
          setProducts([]);
          setMessage('Minimum price cannot be greater than maximum price.');
          setLoading(false);
          return;
        }

        setLoading(true);
        setMessage('');

        const params = new URLSearchParams();

        if (search.trim()) {
          params.append('search', search.trim());
        }

        if (category !== 'All') {
          params.append('category', category);
        }

        if (location.trim()) {
          params.append('location', location.trim());
        }

        if (minPrice !== '') {
          params.append('minPrice', minPrice);
        }

        if (maxPrice !== '') {
          params.append('maxPrice', maxPrice);
        }

        const response = await fetch(
          `${API_BASE_URL}/api/products?${params.toString()}`
        );

        const data = await response.json();

        if (response.ok) {
          setProducts(data.products || []);
        } else {
          setProducts([]);
          setMessage(data.message || 'Failed to load products.');
        }
      } catch (error) {
        console.error('Products loading failed:', error);
        setMessage('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, category, location, minPrice, maxPrice]);

  // Fetch Reviews for Selected Product
  const fetchProductReviews = async (productId) => {
    try {
      setReviewLoading(true);
      setReviews([]);
      setReviewSummary({
        averageRating: 0,
        count: 0
      });

      const response = await fetch(
        `${API_BASE_URL}/api/reviews/product/${productId}`
      );

      const data = await response.json();

      if (response.ok) {
        setReviews(data.reviews || []);
        setReviewSummary({
          averageRating: data.averageRating || 0,
          count: data.count || 0
        });
      }
    } catch (error) {
      console.error('Reviews loading failed:', error);
    } finally {
      setReviewLoading(false);
    }
  };

  // Place Product Order
  const handlePlaceOrder = async () => {
    const quantity = Number(orderQuantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setOrderMessage('Please enter a valid quantity.');
      return;
    }

    if (quantity > selectedProduct.quantity) {
      setOrderMessage('Not enough stock available.');
      return;
    }

    if (!deliveryAddress.trim()) {
      setOrderMessage('Please enter your delivery address.');
      return;
    }

    try {
      setOrdering(true);
      setOrderMessage('');

      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: selectedProduct._id,
          quantity,
          deliveryAddress: deliveryAddress.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setOrderMessage(data.message || 'Failed to place order.');
        return;
      }

      setOrderMessage('Order placed successfully!');

      setProducts((prev) =>
        prev.map((product) =>
          product._id === selectedProduct._id
            ? {
                ...product,
                quantity: product.quantity - quantity
              }
            : product
        )
      );

      setSelectedProduct((prev) => ({
        ...prev,
        quantity: prev.quantity - quantity
      }));

      setOrderQuantity(1);
      setDeliveryAddress('');
    } catch (error) {
      console.error('Order failed:', error);
      setOrderMessage('Unable to connect to the server.');
    } finally {
      setOrdering(false);
    }
  };

  // Show Selected Entrepreneur Business Profile
  if (selectedBusiness) {
    return (
      <div className="customer-business-profile-view">
        <button
          className="business-profile-back-btn"
          onClick={() => setSelectedBusiness(null)}
        >
          ← Back to Products
        </button>

        <BusinessProfile user={selectedBusiness} />
      </div>
    );
  }

  return (
    <div className="browse-products-page">
      <div className="browse-products-heading">
        <h2>Discover Handmade Products</h2>
        <p>
          Explore beautiful products created by talented local entrepreneurs.
        </p>
      </div>

      <div className="browse-products-filters">
        <input
          type="text"
          placeholder="Search products by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === 'All' ? 'All Categories' : item}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Filter by location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <input
          type="number"
          min="0"
          placeholder="Minimum Price (₹)"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />

        <input
          type="number"
          min="0"
          placeholder="Maximum Price (₹)"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

      </div>

      {loading ? (
        <p className="browse-products-message">Loading products...</p>
      ) : message ? (
        <p className="browse-products-message">{message}</p>
      ) : products.length === 0 ? (
        <p className="browse-products-message">
          No products found. Try another search or category.
        </p>
      ) : (
        <>
          <p className="browse-products-count">
            {products.length} product(s) found
          </p>

          <div className="browse-products-grid">
            {products.map((product) => (
              <div className="browse-product-card" key={product._id}>
                {product.image ? (
                  <img
                    src={
                      product.image.startsWith('http')
                        ? product.image
                        : `${API_BASE_URL}${product.image}`
                    }
                    alt={product.name}
                  />
                ) : (
                  <div className="browse-product-placeholder">
                    🎨
                  </div>
                )}

                <div className="browse-product-info">
                  <span className="browse-product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <p className="browse-product-description">
                    {product.description}
                  </p>

                  <h3 className="browse-product-price">
                    ₹{product.price}
                  </h3>

                  <p className="browse-product-quantity">
                    Available: {product.quantity}
                  </p>

                  <p className="browse-product-entrepreneur">
                    By: {product.entrepreneur?.businessName ||
                      product.entrepreneur?.name ||
                      'Local Entrepreneur'}
                  </p>

                  <p className="browse-product-location">
                    📍 {product.entrepreneur?.location ||
                      'Location not available'}
                  </p>

                  {product.entrepreneur?._id && (
                    <button
                      className="browse-business-profile-btn"
                      onClick={() => {
                        setSelectedProduct(null);
                        setSelectedBusiness(product.entrepreneur);
                      }}
                    >
                      View Business Profile
                    </button>
                  )}

                  <button
                    className="browse-product-details-btn"
                    onClick={() => {
                      setSelectedProduct(product);
                      fetchProductReviews(product._id);
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div className="product-details-overlay">
          <div className="product-details-modal">
            <button
              className="product-details-close"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            {selectedProduct.image && (
              <img
                src={
                  selectedProduct.image.startsWith('http')
                    ? selectedProduct.image
                    : `${API_BASE_URL}${selectedProduct.image}`
                }
                alt={selectedProduct.name}
              />
            )}

            <h2>{selectedProduct.name}</h2>

            <span className="browse-product-category">
              {selectedProduct.category}
            </span>

            <h3>₹{selectedProduct.price}</h3>

            <p>{selectedProduct.description}</p>

            <p>Available Quantity: {selectedProduct.quantity}</p>

            <p>
              Business: {selectedProduct.entrepreneur?.businessName ||
                selectedProduct.entrepreneur?.name}
            </p>

            <p>
              Location: {selectedProduct.entrepreneur?.location ||
                'Location not available'}
            </p>

            {selectedProduct.entrepreneur?._id && (
              <button
                className="browse-business-profile-btn"
                onClick={() => {
                  setSelectedProduct(null);
                  setSelectedBusiness(selectedProduct.entrepreneur);
                }}
              >
                View Business Profile
              </button>
            )}

            {/* Product Reviews Section */}
            <div className="product-reviews-section">
              <h3>Customer Reviews</h3>

              {reviewLoading ? (
                <p>Loading reviews...</p>
              ) : (
                <>
                  <div className="review-summary">
                    <h2>
                      ⭐ {reviewSummary.averageRating.toFixed(1)} / 5
                    </h2>
                    <p>
                      Based on {reviewSummary.count} review(s)
                    </p>
                  </div>

                  {reviews.length === 0 ? (
                    <p className="no-reviews-message">
                      No reviews yet. Be the first to review this product!
                    </p>
                  ) : (
                    <div className="product-reviews-list">
                      {reviews.map((review) => (
                        <div className="product-review-card" key={review._id}>
                          <h4>
                            {review.customer?.name || 'Customer'}
                          </h4>

                          <p className="product-review-rating">
                            {'⭐'.repeat(review.rating)}
                            {'☆'.repeat(5 - review.rating)}
                          </p>

                          <p>{review.comment}</p>

                          <small>
                            {new Date(review.createdAt).toLocaleDateString('en-IN')}
                          </small>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Order Form */}
            <div className="order-form">
              <h3>Place Your Order</h3>

              <label>Quantity</label>
              <input
                type="number"
                min="1"
                max={selectedProduct.quantity}
                value={orderQuantity}
                onChange={(e) => setOrderQuantity(e.target.value)}
              />

              <label>Delivery Address</label>
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter your complete delivery address..."
                rows="3"
              />

              <div className="order-total">
                Total Amount: ₹{totalPrice}
              </div>

              {orderMessage && (
                <p className="order-message">{orderMessage}</p>
              )}

              <button
                className="buy-now-btn"
                onClick={handlePlaceOrder}
                disabled={ordering || selectedProduct.quantity < 1}
              >
                {ordering ? 'Placing Order...' : 'Buy Now'}
              </button>
            </div>

            <button
              className="product-details-close-btn"
              onClick={() => setSelectedProduct(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BrowseProducts;
