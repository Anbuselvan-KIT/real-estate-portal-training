import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Real-Estate LiveConnect
        </Link>
        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/">Properties</Link>
              {user.role === 'buyer' && <Link to="/bookmarks">My Bookmarks</Link>}
              {user.role === 'builder' && <Link to="/builder/dashboard">Builder Dashboard</Link>}
              {user.role === 'admin' && <Link to="/admin/dashboard">Admin Dashboard</Link>}
              <span>Welcome, {user.username} ({user.role})</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
