
import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './Availability.css';

function Availability() {
  const [availability, setAvailability] = useState({
    isAvailable: true,
    workingDays: [],
    startTime: '09:00',
    endTime: '18:00'
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ];

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/availability`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setAvailability(data.availability);
        } else {
          setMessage(data.message || 'Failed to load availability.');
        }
      } catch {
            setMessage('Unable to connect to the server.');
            } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, []);

  const handleDayChange = (day) => {
    setAvailability((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((item) => item !== day)
        : [...prev.workingDays, day]
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const token = localStorage.getItem('hunarhub_token');

      const response = await fetch(
        `${API_BASE_URL}/api/availability`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(availability)
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setAvailability(data.availability);
        setMessage('Availability updated successfully!');
      } else {
        setMessage(data.message || 'Failed to update availability.');
      }
    } catch {
        setMessage('Unable to update availability.');
    }finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading availability...</p>;
  }

  return (
    <section className="availability-container">
      <div className="availability-card">
        <h2>Manage Your Availability</h2>
        <p>Set your working days and business hours.</p>

        <form onSubmit={handleSave}>
          <div className="availability-toggle">
            <label>
              <input
                type="checkbox"
                checked={availability.isAvailable}
                onChange={(e) =>
                  setAvailability({
                    ...availability,
                    isAvailable: e.target.checked
                  })
                }
              />
              Available for new requests
            </label>
          </div>

          <div className="availability-days">
            <h3>Working Days</h3>

            <div className="availability-day-list">
              {days.map((day) => (
                <label key={day}>
                  <input
                    type="checkbox"
                    checked={availability.workingDays.includes(day)}
                    onChange={() => handleDayChange(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
          </div>

          <div className="availability-time">
            <div>
              <label>Start Time</label>
              <input
                type="time"
                value={availability.startTime}
                onChange={(e) =>
                  setAvailability({
                    ...availability,
                    startTime: e.target.value
                  })
                }
                required
              />
            </div>

            <div>
              <label>End Time</label>
              <input
                type="time"
                value={availability.endTime}
                onChange={(e) =>
                  setAvailability({
                    ...availability,
                    endTime: e.target.value
                  })
                }
                required
              />
            </div>
          </div>

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Availability'}
          </button>

          {message && <p>{message}</p>}
        </form>
      </div>
    </section>
  );
}

export default Availability;
