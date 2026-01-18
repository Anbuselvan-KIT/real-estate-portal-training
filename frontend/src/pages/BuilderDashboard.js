import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './BuilderDashboard.css';

const BuilderDashboard = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'apartment',
    price: '',
    location: '',
    description: '',
    image: ''
  });

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await axios.get('/api/properties?status=all');
      // Filter to show only builder's properties
      const myProperties = response.data.filter(
        p => p.builder && (p.builder._id === user.id || p.builder === user.id)
      );
      setProperties(myProperties);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingProperty) {
        await axios.put(`/api/properties/${editingProperty._id}`, formData);
      } else {
        await axios.post('/api/properties', formData);
      }
      resetForm();
      fetchProperties();
    } catch (error) {
      console.error('Error saving property:', error);
      alert('Failed to save property');
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      type: property.type,
      price: property.price,
      location: property.location,
      description: property.description || '',
      image: property.image || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this property?')) {
      return;
    }

    try {
      await axios.delete(`/api/properties/${propertyId}`);
      fetchProperties();
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Failed to delete property');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      type: 'apartment',
      price: '',
      location: '',
      description: '',
      image: ''
    });
    setEditingProperty(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Builder Dashboard</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : '+ Add Property'}
        </button>
      </div>

      {showForm && (
        <div className="property-form-card">
          <h2>{editingProperty ? 'Edit Property' : 'Add New Property'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="input-group">
              <label>Type</label>
              <select name="type" value={formData.type} onChange={handleChange} required>
                <option value="apartment">Apartment</option>
                <option value="villa">Villa</option>
              </select>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="input-group">
              <label>Image URL</label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingProperty ? 'Update Property' : 'Add Property'}
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="my-properties">
        <h2>My Properties ({properties.length})</h2>
        {properties.length === 0 ? (
          <p>You haven't added any properties yet.</p>
        ) : (
          <div className="properties-grid">
            {properties.map(property => (
              <div key={property._id} className="property-card-admin">
                <img
                  src={property.image || 'https://via.placeholder.com/300x200?text=Property'}
                  alt={property.title}
                  className="property-image"
                />
                <div className="property-info">
                  <h3>{property.title}</h3>
                  <p><strong>Type:</strong> {property.type}</p>
                  <p><strong>Price:</strong> ₹{property.price?.toLocaleString()}</p>
                  <p><strong>Location:</strong> {property.location}</p>
                  <span className={`status-badge status-${property.status}`}>
                    {property.status}
                  </span>
                  <div className="property-actions">
                    <button
                      onClick={() => handleEdit(property)}
                      className="btn btn-primary"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(property._id)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BuilderDashboard;
