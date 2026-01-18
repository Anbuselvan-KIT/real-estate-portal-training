import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PropertyCard from '../components/PropertyCard';
import './Home.css';

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProperties();
  }, [filter]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const status = filter === 'all' ? 'all' : 'approved';
      const response = await axios.get(`/api/properties?status=${status}`);
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading properties...</div></div>;
  }

  return (
    <div className="container">
      <h1>Available Properties</h1>
      <div className="filter-section">
        <label>Filter: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Properties</option>
          <option value="approved">Approved Only</option>
        </select>
      </div>
      {properties.length === 0 ? (
        <div className="no-properties">
          <p>No properties available at the moment.</p>
        </div>
      ) : (
        <div className="properties-grid">
          {properties.map(property => (
            <PropertyCard key={property._id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
