import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './PropertyDetails.css';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingAmount, setBookingAmount] = useState('');

  useEffect(() => {
    fetchProperty();
    if (user && user.role === 'buyer') {
      checkBookmark();
    }
  }, [id, user]);

  const fetchProperty = async () => {
    try {
      const response = await axios.get(`/api/properties/${id}`);
      setProperty(response.data);
    } catch (error) {
      console.error('Error fetching property:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkBookmark = async () => {
    try {
      const response = await axios.get(`/api/bookmarks/check/${id}`);
      setBookmarked(response.data.bookmarked);
    } catch (error) {
      console.error('Error checking bookmark:', error);
    }
  };

  const handleBookmark = async () => {
    if (!user || user.role !== 'buyer') {
      navigate('/login');
      return;
    }

    try {
      if (bookmarked) {
        await axios.delete(`/api/bookmarks/${id}`);
        setBookmarked(false);
      } else {
        await axios.post(`/api/bookmarks/${id}`);
        setBookmarked(true);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const handleBooking = (e) => {
    e.preventDefault();
    alert('This is a demo. Payment gateway integration is not implemented.');
    setShowBooking(false);
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  if (!property) {
    return <div className="container"><div className="error">Property not found</div></div>;
  }

  const imageUrl = property.image || 'https://via.placeholder.com/600x400?text=Property+Image';

  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="btn btn-secondary">← Back</button>
      <div className="property-details">
        <div className="property-details-image">
          <img src={imageUrl} alt={property.title} />
        </div>
        <div className="property-details-info">
          <h1>{property.title}</h1>
          <div className="property-meta">
            <span className="property-type-badge">{property.type}</span>
            <span className="property-price-large">₹{property.price?.toLocaleString()}</span>
          </div>
          <p className="property-location-large">📍 {property.location}</p>
          {property.description && (
            <div className="property-description">
              <h3>Description</h3>
              <p>{property.description}</p>
            </div>
          )}
          {property.builder && (
            <p className="property-builder-info">
              <strong>Builder:</strong> {property.builder.username} ({property.builder.email})
            </p>
          )}
          <div className="property-actions">
            {user && user.role === 'buyer' && (
              <>
                <button
                  onClick={handleBookmark}
                  className={`btn ${bookmarked ? 'btn-secondary' : 'btn-primary'}`}
                >
                  {bookmarked ? '✓ Bookmarked' : '☆ Bookmark'}
                </button>
                <button
                  onClick={() => setShowBooking(true)}
                  className="btn btn-success"
                >
                  Book Now
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      {showBooking && (
        <div className="booking-modal">
          <div className="booking-modal-content">
            <h2>Book Property</h2>
            <form onSubmit={handleBooking}>
              <div className="input-group">
                <label>Property: {property.title}</label>
              </div>
              <div className="input-group">
                <label>Total Price: ₹{property.price?.toLocaleString()}</label>
              </div>
              <div className="input-group">
                <label>Payment Type</label>
                <select
                  value={bookingAmount}
                  onChange={(e) => setBookingAmount(e.target.value)}
                  required
                >
                  <option value="">Select...</option>
                  <option value="booking">Booking Amount (20%)</option>
                  <option value="full">Full Payment</option>
                </select>
              </div>
              {bookingAmount && (
                <div className="input-group">
                  <label>
                    Amount: ₹
                    {bookingAmount === 'booking'
                      ? Math.round(property.price * 0.2).toLocaleString()
                      : property.price?.toLocaleString()}
                  </label>
                </div>
              )}
              <div className="booking-modal-actions">
                <button type="submit" className="btn btn-success">Proceed to Payment</button>
                <button
                  type="button"
                  onClick={() => setShowBooking(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
            <p className="booking-note">
              Note: This is a demo. Payment gateway integration is not implemented.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetails;
