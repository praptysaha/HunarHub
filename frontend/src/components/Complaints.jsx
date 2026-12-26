
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './Complaints.css';

function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Order Issue');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const token = localStorage.getItem('hunarhub_token');

  const fetchComplaints = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/complaints/my-complaints`,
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

      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

        const loadComplaints = async () => {
            try {
            const response = await fetch(
                `${API_BASE_URL}/api/complaints/my-complaints`,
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

        loadComplaints();
        
        return () => {
            ignore = true;
        };
    }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_BASE_URL}/api/complaints`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            subject,
            category,
            description
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit complaint.');
      }

      setMessage('Complaint submitted successfully!');
      setSubject('');
      setCategory('Order Issue');
      setDescription('');

      await fetchComplaints();

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="complaints-page">
      <h2>Complaints Management</h2>
      <p>Submit your complaint and track its status.</p>

      {message && (
        <div className="complaint-success">{message}</div>
      )}

      {error && (
        <div className="complaint-error">{error}</div>
      )}

      <form className="complaint-form" onSubmit={handleSubmit}>
        <h3>Submit a Complaint</h3>

        <label>Complaint Subject</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter complaint subject"
          required
        />

        <label>Complaint Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Order Issue</option>
          <option>Service Issue</option>
          <option>Payment Issue</option>
          <option>Product Issue</option>
          <option>User Behaviour</option>
          <option>Other</option>
        </select>

        <label>Complaint Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your complaint in detail"
          rows="5"
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>

      <section className="my-complaints">
        <h3>My Complaints</h3>

        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <p>You have not submitted any complaints yet.</p>
        ) : (
          complaints.map((complaint) => (
            <div className="complaint-card" key={complaint._id}>
              <h4>{complaint.subject}</h4>

              <p><strong>Category:</strong> {complaint.category}</p>

              <p><strong>Description:</strong> {complaint.description}</p>

              <p>
                <strong>Against:</strong>{' '}
                {complaint.againstUser?.businessName ||
                  complaint.againstUser?.name ||
                  'Not specified'}
              </p>

              <p>
                <strong>Date:</strong>{' '}
                {new Date(complaint.createdAt).toLocaleDateString()}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <span className={`complaint-status ${complaint.status?.toLowerCase().replace(' ', '-')}`}>
                  {complaint.status}
                </span>
              </p>

              {complaint.adminResponse && (
                <p>
                  <strong>Admin Response:</strong> {complaint.adminResponse}
                </p>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Complaints;
