import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true); // NEW
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.email !== 'joshy.gaurav007@gmail.com') {
      setError('Access denied: Admins only.');
      setTimeout(() => navigate('/'), 2000);
    } else {
      loadBooks();
    }
  }, []);

  const loadBooks = async () => {
    try {
      setLoading(true); // start loading
      const res = await fetch(`/api/books?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (res.ok) setBooks(data);
      else setError(data.message || 'Failed to load books.');
    } catch (err) {
      console.error('Error loading books:', err);
      setError('Failed to load books.');
    } finally {
      setLoading(false); // end loading
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error('Search error:', err);
      setError('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this book?');
    if (!confirmDelete) return;
    try {
      const res = await fetch(`/api/books/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      const data = await res.json();
      if (res.ok) {
        setBooks(prev => prev.filter(book => book._id !== id));
      } else {
        alert(data.message || 'Failed to delete book.');
      }
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete book.');
    }
  };

  return (
    <div className="container bg-light rounded-4">
      <div className="d-flex justify-content-between align-items-center my-4">
        <h2>📘 Admin Dashboard</h2>
        <Link to="/admin/add-book" className="btn btn-success">+ Add Book</Link>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="d-flex justify-content-center mb-4">
        <input
          type="text"
          className="form-control me-2"
          style={{ width: '60%', height: '50px' }}
          placeholder="Search by full title, author, or genre..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn-outline-primary" type="submit">Search</button>
      </form>

      {/* Errors */}
      {error && <p className="text-danger text-center">{error}</p>}
      {loading && <p className="text-center text-muted">Loading...</p>}

      {/* Book Cards */}
      {!loading && (
        <div className="row">
          {books.map(book => (
            <div className="col-md-4 mb-4" key={book._id}>
              <div className="card h-100 shadow">
                <img
                  src={book.coverImage ? `http://localhost:3000${book.coverImage}` : 'assets/books.jpg'}
                  className="card-img-top"
                  alt={book.title}
                  style={{ height: '250px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{book.title}</h5>
                  <p className="card-text text-muted">{book.genre?.join(', ')}</p>
                  <div className="mt-auto d-flex justify-content-between">
                    <Link to={`/admin/books/edit/${book._id}`} className="btn btn-primary btn-sm">
                      Edit
                    </Link>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(book._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {books.length === 0 && !error && (
            <p className="text-muted text-center">No matching books found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;