
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './AdminDashboard.css';

function AdminDashboard() {
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  // Fetch Entrepreneurs
  const fetchEntrepreneurs = async () => {
    try {
      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(
        `${API_BASE_URL}/api/admin/entrepreneurs`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to load entrepreneurs.'
        );
      }

      setEntrepreneurs(data.entrepreneurs || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load Entrepreneurs When Component Mounts
  useEffect(() => {
    let ignore = false;

    const loadEntrepreneurs = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/admin/entrepreneurs`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Failed to load entrepreneurs.'
          );
        }

        if (!ignore) {
          setEntrepreneurs(data.entrepreneurs || []);
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadEntrepreneurs();

    return () => {
      ignore = true;
    };
  }, []);

  // Approve or Reject Entrepreneur
  const updateVerification = async (id, action) => {
    try {
      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(
        `${API_BASE_URL}/api/admin/entrepreneurs/${id}/${action}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Action failed.');
      }

      setMessage(data.message);

      await fetchEntrepreneurs();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Filter Entrepreneurs
  const filteredEntrepreneurs = entrepreneurs.filter(
    (entrepreneur) => {
      if (activeFilter === 'All') {
        return true;
      }

      if (activeFilter === 'Pending') {
        return (
          entrepreneur.verificationStatus === 'pending' ||
          (
            !entrepreneur.verificationStatus &&
            !entrepreneur.isVerified
          )
        );
      }

      if (activeFilter === 'Approved') {
        return (
          entrepreneur.verificationStatus === 'approved' ||
          entrepreneur.isVerified
        );
      }

      return entrepreneur.verificationStatus === 'rejected';
    }
  );

  // Statistics
  const totalEntrepreneurs = entrepreneurs.length;

  const pendingCount = entrepreneurs.filter(
    (entrepreneur) =>
      entrepreneur.verificationStatus === 'pending' ||
      (
        !entrepreneur.verificationStatus &&
        !entrepreneur.isVerified
      )
  ).length;

  const approvedCount = entrepreneurs.filter(
    (entrepreneur) =>
      entrepreneur.verificationStatus === 'approved' ||
      entrepreneur.isVerified
  ).length;

  const rejectedCount = entrepreneurs.filter(
    (entrepreneur) =>
      entrepreneur.verificationStatus === 'rejected'
  ).length;

  // Loading State
  if (loading) {
    return (
        <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Loading entrepreneurs...</p>
        </div>
    );
    }

  return (
    <div className="admin-dashboard">

      <h2>Entrepreneur Verification</h2>

      <p>
        Manage and verify HunarHub entrepreneurs.
      </p>

      {message && (
        <div className="admin-message">
            {message}
        </div>
        )}

      {/* Statistics Cards */}
      <div className="admin-stats">

        <div className="admin-stat-card">
          <span>Total Entrepreneurs</span>
          <h3>{totalEntrepreneurs}</h3>
        </div>

        <div className="admin-stat-card">
          <span>Pending</span>
          <h3>{pendingCount}</h3>
        </div>

        <div className="admin-stat-card">
          <span>Approved</span>
          <h3>{approvedCount}</h3>
        </div>

        <div className="admin-stat-card">
          <span>Rejected</span>
          <h3>{rejectedCount}</h3>
        </div>

      </div>

      {/* Verification Filters */}
      <div className="admin-filters">
        {['All', 'Pending', 'Approved', 'Rejected'].map(
          (filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          )
        )}
      </div>

      {/* Entrepreneur List */}
      <div className="admin-entrepreneur-list">

        {filteredEntrepreneurs.length === 0 ? (
          <p>No entrepreneurs found.</p>
        ) : (
          filteredEntrepreneurs.map((entrepreneur) => (

            <div
              className="admin-entrepreneur-card"
              key={entrepreneur._id}
            >

              <h3>
                {entrepreneur.businessName || entrepreneur.name}
              </h3>

              <p>
                <strong>Name:</strong> {entrepreneur.name}
              </p>

              <p>
                <strong>Email:</strong> {entrepreneur.email}
              </p>

              <p>
                <strong>Phone:</strong>{' '}
                {entrepreneur.phone || 'Not provided'}
              </p>

              <p>
                <strong>Location:</strong>{' '}
                {entrepreneur.location || 'Not provided'}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                {entrepreneur.verificationStatus ||
                  (entrepreneur.isVerified
                    ? 'approved'
                    : 'pending')}
              </p>

              {!entrepreneur.isVerified &&
                entrepreneur.verificationStatus !== 'rejected' && (
                  <div>
                    <button
                      onClick={() =>
                        updateVerification(
                          entrepreneur._id,
                          'approve'
                        )
                      }
                    >
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        updateVerification(
                          entrepreneur._id,
                          'reject'
                        )
                      }
                    >
                      Reject
                    </button>
                  </div>
                )}

            </div>

          ))
        )}

      </div>

    </div>
  );
}

export default AdminDashboard;
