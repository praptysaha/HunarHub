
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './AdminComplaints.css';

function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('All');
  const [responses, setResponses] = useState({});
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const token = localStorage.getItem('hunarhub_token');

  useEffect(() => {
    let ignore = false;

    const fetchComplaints = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/admin/complaints`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Failed to load complaints.');
        }

        if (!ignore) {
          setComplaints(data.complaints || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchComplaints();

    return () => {
      ignore = true;
    };
  }, [token]);

  const handleUpdate = async (complaintId) => {
    setError('');
    setMessage('');

    try {
      setUpdatingId(complaintId);

      const complaint = complaints.find(
        item => item._id === complaintId
      );

      const response = await fetch(
        `${API_BASE_URL}/api/admin/complaints/${complaintId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: statuses[complaintId] || complaint.status,
            adminResponse: responses[complaintId] ?? complaint.adminResponse ?? ''
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to update complaint.');
      }

      setComplaints(prev =>
        prev.map(item =>
          item._id === complaintId
            ? {
                ...item,
                status: data.complaint?.status || statuses[complaintId] || item.status,
                adminResponse:
                  data.complaint?.adminResponse ??
                  responses[complaintId] ??
                  item.adminResponse
              }
            : item
        )
      );

      setMessage('Complaint updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const filteredComplaints = complaints.filter(
    complaint =>
      filter === 'All' || complaint.status === filter
  );

  const counts = {
    Total: complaints.length,
    Pending: complaints.filter(item => item.status === 'Pending').length,
    InReview: complaints.filter(item => item.status === 'In Review').length,
    Resolved: complaints.filter(item => item.status === 'Resolved').length,
    Rejected: complaints.filter(item => item.status === 'Rejected').length
  };

  return (
    <div className="admin-complaints-page">
      <h2>Complaint Management</h2>
      <p>Review customer and entrepreneur complaints.</p>

      {error && <div className="admin-complaint-error">{error}</div>}
      {message && <div className="admin-complaint-success">{message}</div>}

      <section className="admin-complaint-stats">
        <div className="admin-complaint-stat">
          <h3>{counts.Total}</h3>
          <p>Total Complaints</p>
        </div>

        <div className="admin-complaint-stat">
          <h3>{counts.Pending}</h3>
          <p>Pending</p>
        </div>

        <div className="admin-complaint-stat">
          <h3>{counts.InReview}</h3>
          <p>In Review</p>
        </div>

        <div className="admin-complaint-stat">
          <h3>{counts.Resolved}</h3>
          <p>Resolved</p>
        </div>

        <div className="admin-complaint-stat">
          <h3>{counts.Rejected}</h3>
          <p>Rejected</p>
        </div>
      </section>

      <div className="admin-complaint-filters">
        {['All', 'Pending', 'In Review', 'Resolved', 'Rejected'].map(item => (
          <button
            key={item}
            className={filter === item ? 'active' : ''}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="admin-complaint-list">
        <h3>All Complaints</h3>

        {loading ? (
          <p>Loading complaints...</p>
        ) : filteredComplaints.length === 0 ? (
          <p>No complaints found.</p>
        ) : (
          filteredComplaints.map(complaint => (
            <article className="admin-complaint-card" key={complaint._id}>
              <div className="admin-complaint-card-header">
                <h4>{complaint.subject}</h4>
                <span className={`admin-complaint-status ${complaint.status?.toLowerCase().replace(' ', '-')}`}>
                  {complaint.status}
                </span>
              </div>

              <p><strong>Category:</strong> {complaint.category}</p>

              <p>
                <strong>Submitted By:</strong>{' '}
                {complaint.complainant?.name || 'Unknown'}
                {' '}({complaint.complainant?.role || 'User'})
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {complaint.complainant?.email || 'Not available'}
              </p>

              <p>
                <strong>Against:</strong>{' '}
                {complaint.againstUser?.businessName ||
                  complaint.againstUser?.name ||
                  'Not specified'}
              </p>

              <p><strong>Description:</strong> {complaint.description}</p>

              <p>
                <strong>Date:</strong>{' '}
                {new Date(complaint.createdAt).toLocaleDateString()}
              </p>

              <div className="admin-complaint-update">
                <label>Update Status</label>

                <select
                  value={statuses[complaint._id] ?? complaint.status}
                  onChange={e =>
                    setStatuses(prev => ({
                      ...prev,
                      [complaint._id]: e.target.value
                    }))
                  }
                >
                  <option>Pending</option>
                  <option>In Review</option>
                  <option>Resolved</option>
                  <option>Rejected</option>
                </select>

                <label>Admin Response</label>

                <textarea
                  rows="3"
                  value={responses[complaint._id] ?? complaint.adminResponse ?? ''}
                  onChange={e =>
                    setResponses(prev => ({
                      ...prev,
                      [complaint._id]: e.target.value
                    }))
                  }
                  placeholder="Write an update or response..."
                />

                <button
                  onClick={() => handleUpdate(complaint._id)}
                  disabled={updatingId === complaint._id}
                >
                  {updatingId === complaint._id ? 'Updating...' : 'Update Complaint'}
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export default AdminComplaints;
