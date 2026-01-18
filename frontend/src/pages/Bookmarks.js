import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PropertyCard from '../components/PropertyCard';
import './Bookmarks.css';

const Bookmarks = () => {
  const [bookmarkedProperties, setBookmarkedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const response = await axios.get('/api/bookmarks');
      setBookmarkedProperties(response.data);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading bookmarks...</div></div>;
  }

  return (
    <div className="container">
      <h1>My Bookmarks</h1>
      {bookmarkedProperties.length === 0 ? (
        <div className="no-bookmarks">
          <p>You haven't bookmarked any properties yet.</p>
          <Link to="/" className="btn btn-primary">Browse Properties</Link>
        </div>
      ) : (
        <>
          <p className="bookmarks-count">You have {bookmarkedProperties.length} bookmarked {bookmarkedProperties.length === 1 ? 'property' : 'properties'}</p>
          <div className="properties-grid">
            {bookmarkedProperties.map(property => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Bookmarks;
