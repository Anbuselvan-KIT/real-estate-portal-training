import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import RegisterPage from './pages/Register';
import PropertyDetails from './pages/PropertyDetails';
import BuilderDashboard from './pages/BuilderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Bookmarks from './pages/Bookmarks';
import Chat from './components/Chat';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" />;
  }

  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  const [showChat, setShowChat] = useState(false);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route
          path="/builder/dashboard"
          element={
            <ProtectedRoute requiredRole="builder">
              <BuilderDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookmarks"
          element={
            <ProtectedRoute requiredRole="buyer">
              <Bookmarks />
            </ProtectedRoute>
          }
        />
      </Routes>
      {user && (
        <div className="chat-toggle">
          <button onClick={() => setShowChat(!showChat)} className="btn btn-primary">
            {showChat ? 'Hide Chat' : 'Show Chat'}
          </button>
        </div>
      )}
      {user && showChat && <Chat />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
