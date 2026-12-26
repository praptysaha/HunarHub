
import { useCallback, useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';
import './AdminProducts.css';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingId, setDeletingId] = useState('');

  const token = localStorage.getItem('hunarhub_token');

  // Fetch All Products
  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/products`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load products.');
      }

      setProducts(data.products || []);
    } catch (error) {
      setMessage(error.message);
    }
  }, [token]);

  // Fetch Categories
  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/categories`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load categories.');
      }

      setCategories(data.categories || []);
    } catch (error) {
      setMessage(error.message);
    }
  }, []);

  // Initial Data Loading
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchProducts(),
        fetchCategories()
      ]);

      setLoading(false);
    };

    loadData();
  }, [fetchProducts, fetchCategories]);

  // Delete Product
  const handleDeleteProduct = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setMessage('');

      const response = await fetch(
        `${API_BASE_URL}/api/admin/products/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete product.');
      }

      setMessage(data.message);
      await fetchProducts();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setDeletingId('');
    }
  };

  // Add Category
  const handleAddCategory = async (event) => {
    event.preventDefault();

    const name = categoryName.trim();

    if (!name) {
      setMessage('Please enter a category name.');
      return;
    }

    try {
      setSavingCategory(true);
      setMessage('');

      const response = await fetch(
        `${API_BASE_URL}/api/categories`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ name })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add category.');
      }

      setMessage(data.message);
      setCategoryName('');
      await fetchCategories();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSavingCategory(false);
    }
  };

  // Delete Category
  const handleDeleteCategory = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}" category?`
    );

    if (!confirmed) return;

    try {
      setMessage('');

      const response = await fetch(
        `${API_BASE_URL}/api/categories/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete category.');
      }

      setMessage(data.message);
      await fetchCategories();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) {
    return (
      <div className="admin-products-loading">
        <div className="admin-products-spinner"></div>
        <p>Loading product management...</p>
      </div>
    );
  }

  return (
    <div className="admin-products">

      <section className="admin-products-heading">
        <h2>Product Management</h2>
        <p>Manage all products and categories on HunarHub.</p>
      </section>

      {message && (
        <div className="admin-products-message">
          {message}
        </div>
      )}

      {/* Product Statistics */}
      <section className="admin-products-stats">
        <div className="admin-products-stat-card">
          <span>Total Products</span>
          <h3>{products.length}</h3>
        </div>

        <div className="admin-products-stat-card">
          <span>Total Categories</span>
          <h3>{categories.length}</h3>
        </div>
      </section>

      {/* Category Management */}
      <section className="admin-category-section">
        <h2>Manage Categories</h2>

        <form
          className="admin-category-form"
          onSubmit={handleAddCategory}
        >
          <input
            type="text"
            placeholder="Enter new category name"
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            required
          />

          <button type="submit" disabled={savingCategory}>
            {savingCategory ? 'Adding...' : 'Add Category'}
          </button>
        </form>

        <div className="admin-category-list">
          {categories.length === 0 ? (
            <p>No categories available.</p>
          ) : (
            categories.map((category) => (
              <div
                className="admin-category-item"
                key={category._id}
              >
                <span>{category.name}</span>

                <button
                  type="button"
                  onClick={() =>
                    handleDeleteCategory(category._id, category.name)
                  }
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* All Products */}
      <section className="admin-all-products">
        <h2>All Products ({products.length})</h2>

        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="admin-product-list">
            {products.map((product) => (
              <article
                className="admin-product-card"
                key={product._id}
              >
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
                  <div className="admin-product-no-image">
                    No Image
                  </div>
                )}

                <div className="admin-product-info">
                  <h3>{product.name}</h3>

                  <p>
                    <strong>Category:</strong> {product.category}
                  </p>

                  <p>
                    <strong>Price:</strong> ₹{product.price}
                  </p>

                  <p>
                    <strong>Quantity:</strong> {product.quantity}
                  </p>

                  <p>
                    <strong>Entrepreneur:</strong>{' '}
                    {product.entrepreneur?.businessName ||
                      product.entrepreneur?.name ||
                      'Unknown'}
                  </p>

                  <p>
                    <strong>Email:</strong>{' '}
                    {product.entrepreneur?.email || 'Not available'}
                  </p>

                  <p>
                    <strong>Location:</strong>{' '}
                    {product.entrepreneur?.location || 'Not available'}
                  </p>

                  <p>
                    <strong>Availability:</strong>{' '}
                    {product.isAvailable ? 'Available' : 'Unavailable'}
                  </p>

                  <button
                    type="button"
                    className="admin-product-delete"
                    disabled={deletingId === product._id}
                    onClick={() =>
                      handleDeleteProduct(product._id, product.name)
                    }
                  >
                    {deletingId === product._id
                      ? 'Deleting...'
                      : 'Delete Product'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default AdminProducts;
