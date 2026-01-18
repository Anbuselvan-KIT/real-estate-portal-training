import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('properties');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, propertiesRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/properties?status=all')
      ]);
      setUsers(usersRes.data);
      setProperties(propertiesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePropertyStatus = async (propertyId, status) => {
    try {
      await axios.patch(`/api/properties/${propertyId}/status`, { status });
      fetchData();
    } catch (error) {
      console.error('Error updating property status:', error);
      alert('Failed to update property status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await axios.delete(`/api/users/${userId}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading dashboard...</div></div>;
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>
      <div className="dashboard-tabs">
        <button
          className={activeTab === 'properties' ? 'active' : ''}
          onClick={() => setActiveTab('properties')}
        >
          Properties ({properties.length})
        </button>
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          Users ({users.length})
        </button>
      </div>

      {activeTab === 'properties' && (
        <div className="dashboard-section">
          <h2>Manage Properties</h2>
          {properties.length === 0 ? (
            <p>No properties found.</p>
          ) : (
            <div className="properties-list">
              {properties.map(property => (
                <div key={property._id} className="dashboard-card">
                  <div className="card-header">
                    <h3>{property.title}</h3>
                    <span className={`status-badge status-${property.status}`}>
                      {property.status}
                    </span>
                  </div>
                  <div className="card-body">
                    <p><strong>Type:</strong> {property.type}</p>
                    <p><strong>Price:</strong> ₹{property.price?.toLocaleString()}</p>
                    <p><strong>Location:</strong> {property.location}</p>
                    {property.builder && (
                      <p><strong>Builder:</strong> {property.builder.username}</p>
                    )}
                  </div>
                  <div className="card-actions">
                    {property.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handlePropertyStatus(property._id, 'approved')}
                          className="btn btn-success"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handlePropertyStatus(property._id, 'rejected')}
                          className="btn btn-danger"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {property.status === 'approved' && (
                      <button
                        onClick={() => handlePropertyStatus(property._id, 'rejected')}
                        className="btn btn-danger"
                      >
                        Remove Approval
                      </button>
                    )}
                    {property.status === 'rejected' && (
                      <button
                        onClick={() => handlePropertyStatus(property._id, 'approved')}
                        className="btn btn-success"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="dashboard-section">
          <h2>Manage Users</h2>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <div className="users-list">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge role-${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
