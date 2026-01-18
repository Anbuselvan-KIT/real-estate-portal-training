import React from 'react';
import { Link } from 'react-router-dom';
import './PropertyCard.css';

const PropertyCard = ({ property }) => {
  const imageUrl = property.image || 'https://via.placeholder.com/300x200?text=Property+Image';

  return (
    <div className="property-card">
      <img src={imageUrl} alt={property.title} className="property-image" />
      <div className="property-info">
        <h3>{property.title}</h3>
        <div className="property-details">
          <span className="property-type">{property.type}</span>
          <span className="property-price">₹{property.price?.toLocaleString()}</span>
        </div>
        <p className="property-location">📍 {property.location}</p>
        {property.builder && (
          <p className="property-builder">Builder: {property.builder.username}</p>
        )}
        {property.status && (
          <span className={`status-badge status-${property.status}`}>
            {property.status}
          </span>
        )}
        <Link to={`/property/${property._id}`} className="btn btn-primary">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;
