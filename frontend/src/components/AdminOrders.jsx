
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './AdminOrders.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/admin/orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Failed to load orders.');
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((order) => {
    return activeFilter === 'All' || order.status === activeFilter;
  });

  if (loading) {
    return <div className="admin-orders"><p>Loading orders...</p></div>;
  }

  return (
    <div className="admin-orders">
      <h2>Order Monitoring</h2>
      <p>Monitor all product orders placed on HunarHub.</p>

      {error && <div className="admin-order-error">{error}</div>}

      <div className="admin-order-stats">
        <div>
          <span>Total Orders</span>
          <h3>{orders.length}</h3>
        </div>
        <div>
          <span>Pending</span>
          <h3>{orders.filter(o => o.status === 'Pending').length}</h3>
        </div>
        <div>
          <span>Completed</span>
          <h3>{orders.filter(o => o.status === 'Completed').length}</h3>
        </div>
        <div>
          <span>Rejected</span>
          <h3>{orders.filter(o => o.status === 'Rejected').length}</h3>
        </div>
      </div>

      <div className="admin-order-filters">
        {['All', 'Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'].map(
          filter => (
            <button
              key={filter}
              className={activeFilter === filter ? 'active' : ''}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          )
        )}
      </div>

      <div className="admin-order-list">
        {filteredOrders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          filteredOrders.map(order => (
            <div className="admin-order-card" key={order._id}>
              <h3>{order.productName}</h3>

              <p><strong>Customer:</strong> {order.customer?.name || 'Unknown'}</p>
              <p><strong>Customer Email:</strong> {order.customer?.email || 'Not available'}</p>
              <p><strong>Entrepreneur:</strong> {order.entrepreneur?.businessName || order.entrepreneur?.name || 'Unknown'}</p>
              <p><strong>Entrepreneur Email:</strong> {order.entrepreneur?.email || 'Not available'}</p>
              <p><strong>Quantity:</strong> {order.quantity}</p>
              <p><strong>Unit Price:</strong> ₹{order.price}</p>
              <p><strong>Total:</strong> ₹{order.totalPrice}</p>
              <p><strong>Delivery Address:</strong> {order.deliveryAddress}</p>
              <p>
                <strong>Order Date:</strong>{' '}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p>
                <strong>Status:</strong>{' '}
                <span className={`admin-order-status ${order.status?.toLowerCase()}`}>
                  {order.status}
                </span>
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
