
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [reviewForms, setReviewForms] = useState({});
  const [reviewMessages, setReviewMessages] = useState({});
  const [submittingReviews, setSubmittingReviews] = useState({});
  const [reviewedOrderIds, setReviewedOrderIds] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/orders/my-orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.ok) {
          setOrders(data.orders || []);
        } else {
          setMessage(data.message || 'Failed to load orders.');
        }
      } catch (error) {
        console.error('Orders loading failed:', error);
        setMessage('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

    // Fetch Previously Reviewed Orders
  useEffect(() => {
    const fetchMyReviews = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/reviews/my-reviews`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.ok) {
          setReviewedOrderIds(data.reviewedOrderIds || []);
        }
      } catch (error) {
        console.error('My reviews loading failed:', error);
      }
    };

    fetchMyReviews();
  }, []);

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  const handleReviewChange = (orderId, field, value) => {
    setReviewForms((previous) => ({
      ...previous,
      [orderId]: {
        ...previous[orderId],
        [field]: value
      }
    }));
  };

  const submitReview = async (orderId) => {
    const form = reviewForms[orderId] || {};
    const rating = Number(form.rating);
    const comment = form.comment?.trim() || '';

    if (!rating || rating < 1 || rating > 5) {
      setReviewMessages((previous) => ({
        ...previous,
        [orderId]: 'Please select a rating from 1 to 5.'
      }));
      return;
    }

    if (comment.length < 5) {
      setReviewMessages((previous) => ({
        ...previous,
        [orderId]: 'Review must contain at least 5 characters.'
      }));
      return;
    }

    try {
      setSubmittingReviews((previous) => ({
        ...previous,
        [orderId]: true
      }));

      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId,
          rating,
          comment
        })
      });

      const data = await response.json();

      setReviewMessages((previous) => ({
        ...previous,
        [orderId]: data.message || 'Review submission failed.'
      }));

      if (response.ok) {
        setReviewForms((previous) => ({
          ...previous,
          [orderId]: {
            ...previous[orderId],
            submitted: true
          }
        }));
      }
    } catch (error) {
      console.error('Review submission failed:', error);

      setReviewMessages((previous) => ({
        ...previous,
        [orderId]: 'Unable to connect to the server.'
      }));
    } finally {
      setSubmittingReviews((previous) => ({
        ...previous,
        [orderId]: false
      }));
    }
  };

  return (
    <div className="my-orders-page">
      <div className="my-orders-heading">
        <h2>My Orders</h2>
        <p>Track your purchases from local entrepreneurs.</p>
      </div>

      {loading ? (
        <p className="my-orders-message">Loading your orders...</p>
      ) : message ? (
        <p className="my-orders-message">{message}</p>
      ) : orders.length === 0 ? (
        <p className="my-orders-message">
          You have not placed any orders yet.
        </p>
      ) : (
        <>
          <p className="my-orders-count">
            {orders.length} order(s) found
          </p>

          <div className="my-orders-list">
            {orders.map((order) => (
              <div className="my-order-card" key={order._id}>
                {order.product?.image ? (
                  <img
                    src={
                      order.product.image.startsWith('http')
                        ? order.product.image
                        : `${API_BASE_URL}${order.product.image}`
                    }
                    alt={order.productName}
                  />
                ) : (
                  <div className="my-order-placeholder">🎨</div>
                )}

                <div className="my-order-info">
                  <span className="my-order-category">
                    {order.product?.category || 'Product'}
                  </span>

                  <h3>{order.productName}</h3>

                  <p>Quantity: {order.quantity}</p>
                  <p>Price per item: ₹{order.price}</p>

                  <h4>Total: ₹{order.totalPrice}</h4>

                  <p>
                    Entrepreneur: {order.entrepreneur?.businessName ||
                      order.entrepreneur?.name || 'Local Entrepreneur'}
                  </p>

                  <p>Delivery Address: {order.deliveryAddress}</p>

                  <p>
                    Order Date: {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </p>

                  <span className={`my-order-status ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>

                  {order.status === 'Completed' && (
                    <div className="order-review-section">
                      {reviewForms[order._id]?.submitted ||
                        reviewedOrderIds.includes(order._id) ? (
                          <p className="review-success-message">
                            ✓ Already Reviewed. Thank you for your feedback!
                          </p>
                      ) : (
                        <>
                          <h4>Rate This Product</h4>

                          <label htmlFor={`rating-${order._id}`}>
                            Your Rating
                          </label>

                          <select
                            id={`rating-${order._id}`}
                            value={reviewForms[order._id]?.rating || ''}
                            onChange={(event) =>
                              handleReviewChange(
                                order._id,
                                'rating',
                                event.target.value
                              )
                            }
                          >
                            <option value="">Select Rating</option>
                            <option value="5">5 - Excellent</option>
                            <option value="4">4 - Very Good</option>
                            <option value="3">3 - Good</option>
                            <option value="2">2 - Fair</option>
                            <option value="1">1 - Poor</option>
                          </select>

                          <label htmlFor={`comment-${order._id}`}>
                            Write Your Review
                          </label>

                          <textarea
                            id={`comment-${order._id}`}
                            value={reviewForms[order._id]?.comment || ''}
                            onChange={(event) =>
                              handleReviewChange(
                                order._id,
                                'comment',
                                event.target.value
                              )
                            }
                            placeholder="Share your experience with this product..."
                            rows="4"
                          />

                          {reviewMessages[order._id] && (
                            <p className="review-feedback-message">
                              {reviewMessages[order._id]}
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() => submitReview(order._id)}
                            disabled={submittingReviews[order._id]}
                          >
                            {submittingReviews[order._id]
                              ? 'Submitting...'
                              : 'Submit Review'}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default MyOrders;
