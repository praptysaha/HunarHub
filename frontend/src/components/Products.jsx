import { useCallback, useEffect, useState } from 'react';
import API_BASE_URL from '../config/api';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [categories, setCategories] = useState([]);

  const initialForm = {
    name: '',
    description: '',
    category: 'Handicrafts',
    price: '',
    quantity: 1,
    image: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem('hunarhub_token');

  // Fetch Entrepreneur Products
  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/products/my-products`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load products.');
      }

      setProducts(data.products || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch Dynamic Categories
  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/categories`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load categories.');
      }

      const categoryNames = (data.categories || []).map(
        (category) => category.name
      );

      setCategories(categoryNames);

      if (categoryNames.length > 0) {
        setFormData((prev) => ({
          ...prev,
          category: categoryNames.includes(prev.category)
            ? prev.category
            : categoryNames[0]
        }));
      }
    } catch (error) {
      setMessage(error.message);
    }
  }, []);

  // Load Products and Categories
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        fetchProducts(),
        fetchCategories()
      ]);
    };

    loadData();
  }, [fetchProducts, fetchCategories]);

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle Product Image Upload
  const handleImageChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Only JPG, PNG and WEBP images are allowed.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setImagePreview(URL.createObjectURL(file));
    setUploading(true);
    setMessage('');

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/products/upload-image`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: uploadData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Image upload failed.');
      }

      setFormData((prev) => ({
        ...prev,
        image: data.image
      }));

      setMessage('Image uploaded successfully!');
    } catch (error) {
      setImagePreview(
        formData.image
          ? formData.image.startsWith('http')
            ? formData.image
            : `${API_BASE_URL}${formData.image}`
          : ''
      );

      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  // Add or Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploading) {
      setMessage('Please wait until image upload is complete.');
      return;
    }

    setMessage('');

    try {
      const url = editingId
        ? `${API_BASE_URL}/api/products/${editingId}`
        : `${API_BASE_URL}/api/products`;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          quantity: Number(formData.quantity)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Product operation failed.');
      }

      setMessage(data.message);
      setFormData(initialForm);
      setImagePreview('');
      setEditingId(null);

      await fetchProducts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Edit Product
  const handleEdit = (product) => {
    setEditingId(product._id);

    setImagePreview(
      product.image
        ? product.image.startsWith('http')
          ? product.image
          : `${API_BASE_URL}${product.image}`
        : ''
    );

    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      quantity: product.quantity,
      image: product.image || ''
    });

    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel Product Editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialForm);
    setImagePreview('');
    setMessage('');
  };

  // Delete Product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/products/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Product deletion failed.');
      }

      setMessage(data.message);
      await fetchProducts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <section className="dashboard-content-card products-page">
      <h2>Product Management</h2>
      <p>Add and manage your handmade products.</p>

      <form
        className="profile-form products-form"
        onSubmit={handleSubmit}
      >
        <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>

        <label>Product Name</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter product name"
          required
        />

        <label>Product Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter product description"
          rows="4"
          required
        />

        <label>Product Image</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {uploading && <p>Uploading image...</p>}

        {imagePreview && (
          <div style={{ marginTop: '10px' }}>
            <img
              src={imagePreview}
              alt="Product Preview"
              style={{
                width: '180px',
                height: '150px',
                objectFit: 'cover',
                borderRadius: '10px'
              }}
            />
          </div>
        )}

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
          disabled={categories.length === 0}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {categories.length === 0 && (
          <p>Loading categories...</p>
        )}

        <label>Price (₹)</label>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          min="0"
          required
        />

        <label>Available Quantity</label>
        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          min="0"
          required
        />

        <button type="submit" disabled={uploading}>
          {editingId ? 'Update Product' : 'Add Product'}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={handleCancelEdit}
          >
            Cancel Edit
          </button>
        )}

        {message && (
          <p className="profile-message">{message}</p>
        )}
      </form>

      <div style={{ marginTop: '30px' }}>
        <h3>My Products ({products.length})</h3>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>You have not added any products yet.</p>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <div
                key={product._id}
                className="dashboard-content-card product-item"
                style={{ marginTop: '15px' }}
              >
                {product.image && (
                  <img
                    src={
                      product.image.startsWith('http')
                        ? product.image
                        : `${API_BASE_URL}${product.image}`
                    }
                    alt={product.name}
                    style={{
                      width: '100%',
                      maxWidth: '250px',
                      height: '180px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      marginBottom: '12px'
                    }}
                  />
                )}

                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <p>Category: {product.category}</p>
                <p>Price: ₹{product.price}</p>
                <p>Quantity: {product.quantity}</p>

                <button onClick={() => handleEdit(product)}>
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(product._id)}
                  style={{ marginLeft: '10px' }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Products;