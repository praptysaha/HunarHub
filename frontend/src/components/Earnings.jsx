
import { useState, useEffect } from 'react';
import API_BASE_URL from '../config/api';
import './Earnings.css';

function Earnings() {
  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    acceptedOrders: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEarnings = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/orders/entrepreneur-earnings`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Failed to load earnings.'
          );
        }

        setEarnings(data.earnings);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEarnings();
  }, []);

  if (loading) {
    return <div className="earnings-loading">Loading earnings...</div>;
  }

  if (error) {
    return <div className="earnings-error">{error}</div>;
  }

  const stats = [
    {
      title: 'Total Orders',
      value: earnings.totalOrders,
      icon: '🛒'
    },
    {
      title: 'Completed Orders',
      value: earnings.completedOrders,
      icon: '✅'
    },
    {
      title: 'Pending Orders',
      value: earnings.pendingOrders,
      icon: '📩'
    },
    {
      title: 'Accepted Orders',
      value: earnings.acceptedOrders,
      icon: '📦'
    }
  ];

  return (
    <div className="earnings-container">

      <section className="earnings-hero">
        <div>
          <span>YOUR BUSINESS PERFORMANCE</span>
          <h2>Earnings Overview</h2>
          <p>
            Track your completed orders and business revenue.
          </p>
        </div>

        <div className="earnings-total">
          <span>Total Earnings</span>
          <h1>
            ₹{earnings.totalEarnings.toLocaleString('en-IN')}
          </h1>
          <p>From completed orders</p>
        </div>
      </section>

      <section className="earnings-stats">
        {stats.map((item) => (
          <div className="earnings-stat-card" key={item.title}>
            <span className="earnings-stat-icon">
              {item.icon}
            </span>

            <div>
              <h3>{item.value}</h3>
              <p>{item.title}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="earnings-summary">
        <h2>Earnings Summary</h2>

        <div className="earnings-summary-row">
          <span>Revenue from Completed Orders</span>
          <strong>
            ₹{earnings.totalEarnings.toLocaleString('en-IN')}
          </strong>
        </div>

        <div className="earnings-summary-row">
          <span>Completed Orders</span>
          <strong>{earnings.completedOrders}</strong>
        </div>

        <div className="earnings-summary-row">
          <span>Pending Orders</span>
          <strong>{earnings.pendingOrders}</strong>
        </div>

        <div className="earnings-summary-row">
          <span>Accepted Orders</span>
          <strong>{earnings.acceptedOrders}</strong>
        </div>
      </section>

    </div>
  );
}

export default Earnings;
