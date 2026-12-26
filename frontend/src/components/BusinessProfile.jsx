import { useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';

function BusinessProfile({ user }) {
  const [entrepreneur, setEntrepreneur] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchBusinessProfile = async () => {
      try {
        const profileResponse = await fetch(
          `${API_BASE_URL}/api/auth/entrepreneurs/${user._id}`
        );

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
          throw new Error(profileData.message || 'Business profile not found.');
        }

        setEntrepreneur(profileData.entrepreneur);

        const productsResponse = await fetch(
          `${API_BASE_URL}/api/products/entrepreneur/${user._id}`
        );

        const productsData = await productsResponse.json();

        if (!productsResponse.ok) {
          throw new Error(productsData.message || 'Products could not be loaded.');
        }

        setProducts(productsData.products || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchBusinessProfile();
    }
  }, [user]);

  if (loading) {
    return <section className="dashboard-content-card">Loading business profile...</section>;
  }

  if (!entrepreneur) {
    return (
      <section className="dashboard-content-card">
        <h2>Business Profile</h2>
        <p>{message || 'Business profile could not be loaded.'}</p>
      </section>
    );
  }

  return (
    <section className="business-profile-page">
      <div className="business-profile-banner">
        <div className="business-profile-avatar">
          {entrepreneur.businessName?.charAt(0) || entrepreneur.name?.charAt(0)}
        </div>

        <div>
          <span className="business-profile-label">LOCAL ENTREPRENEUR</span>
          <h2>{entrepreneur.businessName || entrepreneur.name}</h2>
          <p>{entrepreneur.location || 'Location not provided'}</p>

          {entrepreneur.isVerified && (
            <span className="business-verified">✓ Verified Entrepreneur</span>
          )}
        </div>
      </div>

      <div className="business-profile-content">
        <div className="business-info-card">
          <h3>About Our Business</h3>
          <p>
            {entrepreneur.businessDescription ||
              'No business description has been added yet.'}
          </p>
        </div>

        <div className="business-info-card">
          <h3>Our Skills</h3>
          <div className="business-tags">
            {entrepreneur.skills?.length > 0
              ? entrepreneur.skills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))
              : <p>No skills added yet.</p>}
          </div>
        </div>

        <div className="business-info-card">
          <h3>Services We Offer</h3>
          <div className="business-tags">
            {entrepreneur.services?.length > 0
              ? entrepreneur.services.map((service, index) => (
                  <span key={index}>{service}</span>
                ))
              : <p>No services added yet.</p>}
          </div>
        </div>

                <div className="business-info-card">
          <h3>Business Availability</h3>

          {entrepreneur.availability ? (
            <>
              <p>
                <strong>Status: </strong>
                {entrepreneur.availability.isAvailable
                  ? 'Available for new requests'
                  : 'Currently Not Available'}
              </p>

              <p><strong>Working Days:</strong></p>

              <div className="business-tags">
                {entrepreneur.availability.workingDays?.length > 0
                  ? entrepreneur.availability.workingDays.map((day) => (
                      <span key={day}>{day}</span>
                    ))
                  : <p>No working days specified.</p>}
              </div>

              <p>
                <strong>Business Hours:</strong>{' '}
                {entrepreneur.availability.startTime} - {entrepreneur.availability.endTime}
              </p>
            </>
          ) : (
            <p>Availability information has not been added yet.</p>
          )}
        </div>

        <div className="business-products-section">
          <div className="business-products-heading">
            <h3>Our Products</h3>
            <span>{products.length} Products</span>
          </div>

          {products.length > 0 ? (
            <div className="business-products-grid">
              {products.map((product) => (
                <article className="business-product-card" key={product._id}>
                  {product.image ? (
                    <img
                      src={
                        product.image.startsWith('http')
                          ? product.image
                          : `${API_BASE_URL}${product.image}`
                      }
                      alt={product.name}
                    />
                  ) : (
                    <div className="business-product-placeholder">
                      Handmade Product
                    </div>
                  )}

                  <div className="business-product-info">
                    <small>{product.category}</small>
                    <h4>{product.name}</h4>
                    <p>₹{product.price}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>No available products yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default BusinessProfile;