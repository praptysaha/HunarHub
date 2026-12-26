import { useState } from 'react';
import API_BASE_URL from '../config/api';

function Profile({ user, onUserUpdate }) {
  const [formData, setFormData] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    businessName: user?.businessName || '',
    businessDescription: user?.businessDescription || '',
    skills: user?.skills?.join(', ') || '',
    services: user?.services?.join(', ') || ''
  }));

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(
        `${API_BASE_URL}/api/auth/profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: formData.name,
            phone: formData.phone,
            location: formData.location,
            businessName: formData.businessName,
            businessDescription: formData.businessDescription,
            skills: formData.skills.split(',').map(item => item.trim()).filter(Boolean),
            services: formData.services.split(',').map(item => item.trim()).filter(Boolean)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed.');
      }

      onUserUpdate(data.user);
      setMessage('Profile updated successfully!');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const isEntrepreneur = user?.role === 'entrepreneur';

  return (
    <section className="dashboard-content-card profile-card">
      <h2>My Profile</h2>
      <p>View and update your personal information.</p>

      <form className="profile-form" onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          value={formData.email}
          readOnly
        />

        <label>Phone Number</label>
        <input
          name="phone"
          value={formData.phone}
          onChange={handleChange}
        />

        <label>Location</label>
        <input
          name="location"
          value={formData.location}
          onChange={handleChange}
        />

        {isEntrepreneur && (
          <>
            <h3>Business Information</h3>

            <label>Business Name</label>
            <input
              name="businessName"
              value={formData.businessName}
              onChange={handleChange}
            />

            <label>Business Description</label>
            <textarea
              name="businessDescription"
              value={formData.businessDescription}
              onChange={handleChange}
              rows="4"
            />

            <label>Skills (comma separated)</label>
            <input
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="Pottery, Painting, Tailoring"
            />

            <label>Services (comma separated)</label>
            <input
              name="services"
              value={formData.services}
              onChange={handleChange}
              placeholder="Custom Painting, Stitching"
            />
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>

        {message && <p className="profile-message">{message}</p>}
      </form>
    </section>
  );
}

export default Profile;