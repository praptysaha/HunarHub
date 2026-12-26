
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './AdminServiceRequests.css';

function AdminServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/admin/service-requests`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Failed to load service requests.'
          );
        }

        setRequests(data.requests || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const filteredRequests = requests.filter(request => {
    return activeFilter === 'All' || request.status === activeFilter;
  });

  if (loading) {
    return (
      <div className="admin-service-requests">
        <p>Loading service requests...</p>
      </div>
    );
  }

  return (
    <div className="admin-service-requests">
      <h2>Service Request Monitoring</h2>

      <p>Monitor all service requests submitted on HunarHub.</p>

      {error && (
        <div className="admin-service-error">{error}</div>
      )}

      <div className="admin-service-stats">
        <div>
          <span>Total Requests</span>
          <h3>{requests.length}</h3>
        </div>

        <div>
          <span>Pending</span>
          <h3>{requests.filter(r => r.status === 'Pending').length}</h3>
        </div>

        <div>
          <span>Completed</span>
          <h3>{requests.filter(r => r.status === 'Completed').length}</h3>
        </div>

        <div>
          <span>Rejected</span>
          <h3>{requests.filter(r => r.status === 'Rejected').length}</h3>
        </div>
      </div>

      <div className="admin-service-filters">
        {['All', 'Pending', 'Accepted', 'Completed', 'Rejected'].map(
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

      <div className="admin-service-list">
        {filteredRequests.length === 0 ? (
          <p>No service requests found.</p>
        ) : (
          filteredRequests.map(request => (
            <div
              className="admin-service-card"
              key={request._id}
            >
              <h3>{request.serviceName}</h3>

              <p>
                <strong>Customer:</strong>{' '}
                {request.customer?.name || request.customerName || 'Unknown'}
              </p>

              <p>
                <strong>Customer Email:</strong>{' '}
                {request.customer?.email || 'Not available'}
              </p>

              <p>
                <strong>Customer Phone:</strong>{' '}
                {request.customer?.phone || request.customerPhone || 'Not provided'}
              </p>

              <p>
                <strong>Entrepreneur:</strong>{' '}
                {request.entrepreneur?.businessName ||
                  request.entrepreneur?.name ||
                  'Unknown'}
              </p>

              <p>
                <strong>Entrepreneur Email:</strong>{' '}
                {request.entrepreneur?.email || 'Not available'}
              </p>

              <p>
                <strong>Description:</strong>{' '}
                {request.description}
              </p>

              <p>
                <strong>Location:</strong>{' '}
                {request.location}
              </p>

              <p>
                <strong>Preferred Date:</strong>{' '}
                {request.preferredDate
                  ? new Date(request.preferredDate).toLocaleDateString()
                  : 'Not specified'}
              </p>

              <p>
                <strong>Request Date:</strong>{' '}
                {new Date(request.createdAt).toLocaleDateString()}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <span className={`admin-service-status ${request.status?.toLowerCase()}`}>
                  {request.status}
                </span>
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminServiceRequests;
