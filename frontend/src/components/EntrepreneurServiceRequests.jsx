
import { useEffect, useState, useCallback } from 'react';
import API_BASE_URL from '../config/api';

function EntrepreneurServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem('hunarhub_token');

  const fetchRequests = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/service-requests/entrepreneur-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load service requests.');
      }

      setRequests(data.requests || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const handleStatusUpdate = async (requestId, status) => {
    setUpdatingId(requestId);
    setMessage('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/service-requests/${requestId}/status`,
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

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed.');
      }

      setMessage(data.message);
      await fetchRequests();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <p className="service-message">Loading incoming service requests...</p>;
  }

  return (
    <div className="service-requests-page">
      <section className="service-section">
        <h2>Incoming Service Requests</h2>
        <p>Review customer requests and manage your service work.</p>

        {message && (
          <p className="service-message">{message}</p>
        )}

        {requests.length === 0 ? (
          <p>No incoming service requests yet.</p>
        ) : (
          <div className="service-request-list">
            {requests.map((request) => (
              <div className="service-request-card" key={request._id}>
                <h3>{request.serviceName}</h3>

                <p>
                  <strong>Customer:</strong>{' '}
                  {request.customer?.name || request.customerName}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {request.customer?.email || 'Not provided'}
                </p>

                <p>
                  <strong>Phone:</strong>{' '}
                  {request.customer?.phone || request.customerPhone || 'Not provided'}
                </p>

                <p>
                  <strong>Description:</strong> {request.description}
                </p>

                <p>
                  <strong>Location:</strong> {request.location}
                </p>

                <p>
                  <strong>Preferred Date:</strong>{' '}
                  {request.preferredDate
                    ? new Date(request.preferredDate).toLocaleDateString()
                    : 'Not specified'}
                </p>

                <p>
                  <strong>Submitted:</strong>{' '}
                  {new Date(request.createdAt).toLocaleDateString()}
                </p>

                <span className={`service-status status-${request.status.toLowerCase()}`}>
                  {request.status}
                </span>

                <div className="service-request-actions">
                  {request.status === 'Pending' && (
                    <>
                      <button
                        className="accept-service-btn"
                        disabled={updatingId === request._id}
                        onClick={() => handleStatusUpdate(request._id, 'Accepted')}
                      >
                        Accept
                      </button>

                      <button
                        className="reject-service-btn"
                        disabled={updatingId === request._id}
                        onClick={() => handleStatusUpdate(request._id, 'Rejected')}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {request.status === 'Accepted' && (
                    <button
                      className="complete-service-btn"
                      disabled={updatingId === request._id}
                      onClick={() => handleStatusUpdate(request._id, 'Completed')}
                    >
                      Mark as Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default EntrepreneurServiceRequests;
