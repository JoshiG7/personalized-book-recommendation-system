import React, { useContext } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import AddBook from './pages/AddBook';
import EditBook from './pages/EditBook';
import BookDetail from './pages/BookDetail';
import SearchResults from './pages/SearchResults';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="container-fluid bg-light min-vh-100 d-flex flex-column">
      {/* Header */}
      <header className="bg-primary text-white py-3 px-4">
  <div className="d-flex flex-column flex-md-row justify-content-between align-items-center text-center text-md-start">
    <h3 className="mb-2 mb-md-0">📚 Book Recommendation System</h3>
    
    <nav className="d-flex flex-wrap justify-content-center justify-content-md-end align-items-center">
      {!user ? (
        <>
          <Link className="btn btn-outline-light mx-1 my-1" to="/register">Register</Link>
          <Link className="btn btn-outline-light mx-1 my-1" to="/login">Login</Link>
        </>
      ) : (
        <>
          <span className="me-md-3 my-1">Welcome, {user.username}&nbsp;&nbsp;</span>
          <button className="btn btn-outline-light my-1" onClick={handleLogout}>Logout</button>
        </>
      )}
    </nav>
  </div>
</header>

      {/* Main Content */}
      <main className="flex-grow-1 d-flex justify-content-center align-items-center p-3">
        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/add-book" element={
            <ProtectedRoute>
              <AddBook />
            </ProtectedRoute>
          } />
          <Route path="/admin/books/edit/:id" element={
            <ProtectedRoute>
              <EditBook />
            </ProtectedRoute>
          } />
          <Route path="/book/:id" element={
            <ProtectedRoute>
              <BookDetail />
            </ProtectedRoute>
          } />
          <Route path="/search" element={
            <ProtectedRoute>
              <SearchResults />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;