
import { useEffect, useState, useCallback } from 'react';
import API_BASE_URL from '../config/api';

function ServiceRequests() {
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [selectedEntrepreneur, setSelectedEntrepreneur] = useState(null);

  const [formData, setFormData] = useState({
    serviceName: '',
    description: '',
    location: '',
    preferredDate: ''
  });

  const token = localStorage.getItem('hunarhub_token');

  const fetchData = useCallback(async () =>  {
    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [entrepreneurResponse, requestResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/auth/entrepreneurs`, { headers }),
        fetch(`${API_BASE_URL}/api/service-requests/my-requests`, { headers })
      ]);

      const entrepreneurData = await entrepreneurResponse.json();
      const requestData = await requestResponse.json();

      if (!entrepreneurResponse.ok || !requestResponse.ok) {
        throw new Error(
          entrepreneurData.message ||
          requestData.message ||
          'Failed to load service information.'
        );
      }

      setEntrepreneurs(entrepreneurData.entrepreneurs || []);
      setRequests(requestData.requests || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
        fetchData();
    }, 0);

    return () => clearTimeout(timer);
    }, [fetchData]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/service-requests`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            entrepreneurId: selectedEntrepreneur._id,
            ...formData
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request submission failed.');
      }

      setMessage('Service request submitted successfully!');
      setSelectedEntrepreneur(null);

      setFormData({
        serviceName: '',
        description: '',
        location: '',
        preferredDate: ''
      });

      await fetchData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) {
    return <p className="service-message">Loading service information...</p>;
  }

  return (
    <div className="service-requests-page">
      <section className="service-section">
        <h2>Find Local Service Providers</h2>
        <p>Connect with talented local entrepreneurs and request their services.</p>

        {message && <p className="service-message">{message}</p>}

        <div className="entrepreneur-list">
          {entrepreneurs.length === 0 ? (
            <p>No entrepreneurs found.</p>
          ) : (
            entrepreneurs.map((entrepreneur) => (
              <div className="entrepreneur-card" key={entrepreneur._id}>
                <h3>
                  {entrepreneur.businessName || entrepreneur.name}
                </h3>

                <p><strong>Owner:</strong> {entrepreneur.name}</p>
                <p><strong>Location:</strong> {entrepreneur.location || 'Not provided'}</p>
                <p><strong>About:</strong> {entrepreneur.businessDescription || 'No description available.'}</p>
                <p><strong>Skills:</strong> {entrepreneur.skills?.join(', ') || 'Not listed'}</p>
                <p><strong>Services:</strong> {entrepreneur.services?.join(', ') || 'Not listed'}</p>

                <button
                  className="request-service-btn"
                  onClick={() => {
                    setSelectedEntrepreneur(entrepreneur);
                    setMessage('');
                  }}
                >
                  Request Service
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {selectedEntrepreneur && (
        <section className="service-form-section">
          <h2>
            Request Service from {selectedEntrepreneur.businessName || selectedEntrepreneur.name}
          </h2>

          <form onSubmit={handleSubmit}>
            <label>Service Name</label>
            <input
              type="text"
              name="serviceName"
              value={formData.serviceName}
              onChange={handleChange}
              required
              placeholder="e.g. Custom Tailoring"
            />

            <label>Describe Your Requirements</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Explain what service you need..."
            />

            <label>Your Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              placeholder="Enter your location"
            />

            <label>Preferred Date</label>
            <input
              type="date"
              name="preferredDate"
              value={formData.preferredDate}
              onChange={handleChange}
            />

            <button type="submit" className="request-service-btn">
              Submit Request
            </button>

            <button
              type="button"
              className="cancel-service-btn"
              onClick={() => setSelectedEntrepreneur(null)}
            >
              Cancel
            </button>
          </form>
        </section>
      )}

      <section className="my-service-requests">
        <h2>My Service Requests</h2>

        {requests.length === 0 ? (
          <p>No service requests submitted yet.</p>
        ) : (
          <div className="service-request-list">
            {requests.map((request) => (
              <div className="service-request-card" key={request._id}>
                <h3>{request.serviceName}</h3>
                <p><strong>Business:</strong> {request.entrepreneur?.businessName || request.entrepreneur?.name || 'Entrepreneur'}</p>
                <p><strong>Description:</strong> {request.description}</p>
                <p><strong>Location:</strong> {request.location}</p>
                <p><strong>Preferred Date:</strong> {request.preferredDate ? new Date(request.preferredDate).toLocaleDateString() : 'Not specified'}</p>
                <p><strong>Submitted:</strong> {new Date(request.createdAt).toLocaleDateString()}</p>
                <span className={`service-status status-${request.status.toLowerCase()}`}>
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ServiceRequests;
