import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const genresList = [
  "Action", "Adventure", "Romance", "Science Fiction",
  "Fantasy", "Thriller", "Horror", "Drama", "Mystery", "Comedy"
];

const Dashboard = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedGenres, setSelectedGenres] = useState([]);

  const user = JSON.parse(localStorage.getItem('user'));

  const loadBooks = async () => {
    try {
      const res = await fetch(`/api/dashboard?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error('Error fetching books:', err);
      setError('Failed to load books.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !user.email) {
      setError('User not found.');
      setLoading(false);
    } else {
      loadBooks();
    }
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}&email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error("Search error:", err);
      setError("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenreClick = async (genre) => {
  const updated = selectedGenres.includes(genre)
    ? selectedGenres.filter(g => g !== genre)
    : [...selectedGenres, genre];

  setSelectedGenres(updated);
  setLoading(true); // ✅ Show loading in Recommended Books

  try {
    const res = await fetch(`/api/dashboard?email=${encodeURIComponent(user.email)}`);
    const data = await res.json();

    if (updated.length > 0) {
      const lowerGenres = updated.map(g => g.toLowerCase());
      const filtered = data.filter(book =>
        book.genre.some(g => lowerGenres.includes(g.toLowerCase()))
      );
      setBooks(filtered);
    } else {
      setBooks(data);
    }
  } catch (err) {
    console.error("Genre filter error:", err);
    setError("Failed to filter by genre.");
  } finally {
    setLoading(false); // ✅ Always stop loading
  }
};

  return (
    <div className="container-fluid mt-4">
      <div className="row">
        {/* Left Section: Search + Book Cards */}
        <div className="col-md-9 bg-light rounded-4 pb-4 mb-4">
          <h2 className="text-center pt-4">📚 Recommended Books</h2>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="d-flex justify-content-center my-4">
            <input
              type="text"
              className="form-control w-50 me-2"
              style={{ maxWidth: '400px', height: '52px' }}
              placeholder="Search by title, author, or genre..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn btn-outline-primary" type="submit">Search</button>
          </form>

          {loading && <p className="text-center">Loading...</p>}
          {error && <p className="text-danger text-center">{error}</p>}

          <div className="row px-3">
            {!loading && books.length === 0 && (
              <div className="text-center text-muted">No books found.</div>
            )}

            {books.map(book => (
              <div className="col-md-6 col-lg-4 mb-4" key={book._id}>
                <div className="card h-100 shadow-sm">
                  <img
                    src={book.coverImage ? `http://localhost:3000${book.coverImage}` : 'assets/books.jpg'}
                    className="card-img-top"
                    alt={book.title}
                    style={{ height: '250px', objectFit: 'cover' }}
                  />
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{book.title}</h5>
                    <p className="card-text text-muted">{book.genre.join(', ')}</p>
                    <Link to={`/book/${book._id}`} className="btn btn-primary mt-auto">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Genre Filter Panel - Right Sidebar */}
        <div className="col-md-3 mb-4">
          <div className="border rounded p-3 bg-white shadow-sm">
            <h5 className="mb-3">📌 Filter by Genre</h5>
            {genresList.map((genre) => (
              <div key={genre}>
                <button
                  className={`btn btn-sm w-100 text-start mb-2 ${selectedGenres.includes(genre) ? 'btn-primary text-white' : 'btn-outline-primary'}`}
                  onClick={() => handleGenreClick(genre)}
                >
                  {genre}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;