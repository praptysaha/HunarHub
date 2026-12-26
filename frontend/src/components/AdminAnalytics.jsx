import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './AdminAnalytics.css';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/admin/analytics`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Failed to load analytics.');
        }

        setAnalytics(data.analytics);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="analytics-message">Loading Analytics...</div>;
  }

  if (error) {
    return <div className="analytics-error">{error}</div>;
  }

  if (!analytics) return null;

  const statCards = [
    {
      title: 'Total Users',
      value: analytics.users.total,
      detail: `${analytics.users.customers} Customers`,
      icon: '👥'
    },
    {
      title: 'Entrepreneurs',
      value: analytics.users.entrepreneurs,
      detail: `${analytics.verification.approved} Approved`,
      icon: '🏪'
    },
    {
      title: 'Total Products',
      value: analytics.products.total,
      detail: `${analytics.products.categories} Categories`,
      icon: '📦'
    },
    {
      title: 'Total Orders',
      value: analytics.orders.total,
      detail: `${analytics.orders.completed} Completed`,
      icon: '🛒'
    },
    {
      title: 'Completed Sales',
      value: `₹${analytics.sales.totalCompletedSales.toLocaleString('en-IN')}`,
      detail: 'Completed Orders Only',
      icon: '💰'
    },
    {
      title: 'Service Requests',
      value: analytics.serviceRequests.total,
      detail: `${analytics.serviceRequests.completed} Completed`,
      icon: '🛠️'
    },
    {
      title: 'Total Reviews',
      value: analytics.reviews.total,
      detail: `Average ${analytics.reviews.averageRating}/5`,
      icon: '⭐'
    },
    {
      title: 'Total Complaints',
      value: analytics.complaints.total,
      detail: `${analytics.complaints.resolved} Resolved`,
      icon: '📋'
    }
  ];

  const statusSections = [
    {
      title: 'Entrepreneur Verification',
      items: [
        { label: 'Approved', value: analytics.verification.approved },
        { label: 'Pending', value: analytics.verification.pending },
        { label: 'Rejected', value: analytics.verification.rejected }
      ]
    },
    {
      title: 'Order Status',
      items: [
        { label: 'Pending', value: analytics.orders.pending },
        { label: 'Accepted', value: analytics.orders.accepted },
        { label: 'Completed', value: analytics.orders.completed },
        { label: 'Rejected', value: analytics.orders.rejected },
        { label: 'Cancelled', value: analytics.orders.cancelled }
      ]
    },
    {
      title: 'Service Request Status',
      items: [
        { label: 'Pending', value: analytics.serviceRequests.pending },
        { label: 'Accepted', value: analytics.serviceRequests.accepted },
        { label: 'Completed', value: analytics.serviceRequests.completed },
        { label: 'Rejected', value: analytics.serviceRequests.rejected }
      ]
    },
    {
      title: 'Complaint Status',
      items: [
        { label: 'Pending', value: analytics.complaints.pending },
        { label: 'In Review', value: analytics.complaints.inReview },
        { label: 'Resolved', value: analytics.complaints.resolved },
        { label: 'Rejected', value: analytics.complaints.rejected }
      ]
    }
  ];

  return (
    <div className="admin-analytics">

      <div className="analytics-heading">
        <div>
          <h2>Platform Analytics</h2>
          <p>Monitor your HunarHub platform performance.</p>
        </div>
      </div>

      <div className="analytics-stats-grid">
        {statCards.map((card) => (
          <div className="analytics-stat-card" key={card.title}>
            <div className="analytics-card-top">
              <span>{card.title}</span>
              <span className="analytics-icon">{card.icon}</span>
            </div>

            <h3>{card.value}</h3>
            <p>{card.detail}</p>
          </div>
        ))}
      </div>

      <div className="analytics-section">
        <h3>Platform Status Overview</h3>

        <div className="analytics-status-grid">
          {statusSections.map((section) => (
            <div className="analytics-status-card" key={section.title}>
              <h4>{section.title}</h4>

              {section.items.map((item) => (
                <div className="analytics-status-row" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="analytics-section">
        <h3>Customer Rating Distribution</h3>

        <div className="analytics-rating-card">
          {[5, 4, 3, 2, 1].map((rating) => {
            const item = analytics.reviews.ratingDistribution.find(
              (entry) => entry.rating === rating
            );

            const count = item ? item.count : 0;

            const percentage = analytics.reviews.total
              ? (count / analytics.reviews.total) * 100
              : 0;

            return (
              <div className="rating-row" key={rating}>
                <span>{rating} ⭐</span>

                <div className="rating-bar">
                  <div
                    className="rating-bar-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <strong>{count}</strong>
              </div>
            );
          })}
        </div>
      </div>

      <div className="analytics-footer">
        <p>HunarHub Platform Performance Report</p>
      </div>

    </div>
  );
};

export default AdminAnalytics;