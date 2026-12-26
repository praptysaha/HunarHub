
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';

function EntrepreneurOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(
        `${API_BASE_URL}/api/orders/entrepreneur-orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setOrders(data.orders || []);
        setMessage('');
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

  useEffect(() => {
    const loadOrders = async () => {
      await fetchOrders();
    };

    loadOrders();
  }, []);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setMessage('');

      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(
        `${API_BASE_URL}/api/orders/${orderId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        await fetchOrders();
      } else {
        setMessage(data.message || 'Failed to update order.');
      }
    } catch (error) {
      console.error('Order update failed:', error);
      setMessage('Unable to update order.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <p>Loading incoming orders...</p>;
  }

  return (
    <section className="entrepreneur-orders">
      <div className="orders-heading">
        <h2>Incoming Orders</h2>
        <p>Manage orders placed by your customers.</p>
      </div>

      {message && (
        <div className="orders-message">
          {message}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="dashboard-content-card">
          <h3>No Orders Yet</h3>
          <p>New customer orders will appear here.</p>
        </div>
      ) : (
        <div className="entrepreneur-orders-list">
          {orders.map((order) => (
            <article className="entrepreneur-order-card" key={order._id}>
              <div className="entrepreneur-order-top">
                <div>
                  <h3>{order.productName}</h3>
                  <p>
                    Order ID: {order._id}
                  </p>
                </div>

                <span className={`order-status status-${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="entrepreneur-order-details">
                <p>
                  <strong>Customer:</strong>{' '}
                  {order.customer?.name || 'Customer'}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {order.customer?.email || 'Not available'}
                </p>

                <p>
                  <strong>Phone:</strong>{' '}
                  {order.customer?.phone || 'Not available'}
                </p>

                <p>
                  <strong>Category:</strong>{' '}
                  {order.product?.category || 'Not available'}
                </p>

                <p>
                  <strong>Quantity:</strong> {order.quantity}
                </p>

                <p>
                  <strong>Price per item:</strong> ₹{order.price}
                </p>

                <p>
                  <strong>Total Amount:</strong> ₹{order.totalPrice}
                </p>

                <p>
                  <strong>Delivery Address:</strong>{' '}
                  {order.deliveryAddress}
                </p>

                <p>
                  <strong>Order Date:</strong>{' '}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              {order.status === 'Pending' && (
                <div className="entrepreneur-order-actions">
                  <button
                    className="accept-order-btn"
                    disabled={updatingId === order._id}
                    onClick={() => handleStatusUpdate(order._id, 'Accepted')}
                  >
                    {updatingId === order._id ? 'Updating...' : 'Accept Order'}
                  </button>

                  <button
                    className="reject-order-btn"
                    disabled={updatingId === order._id}
                    onClick={() => handleStatusUpdate(order._id, 'Rejected')}
                  >
                    Reject Order
                  </button>
                </div>
              )}

              {order.status === 'Accepted' && (
                <div className="entrepreneur-order-actions">
                  <button
                    className="complete-order-btn"
                    disabled={updatingId === order._id}
                    onClick={() => handleStatusUpdate(order._id, 'Completed')}
                  >
                    {updatingId === order._id
                      ? 'Updating...'
                      : 'Mark as Completed'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default EntrepreneurOrders;
