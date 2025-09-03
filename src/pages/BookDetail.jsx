import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

const BookDetail = () => {
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem('user'));

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(0);
  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3000/api/book/${id}`)
      .then(res => res.json())
      .then(data => setBook(data))
      .catch(err => console.error('Failed to load book:', err));

    fetch(`http://localhost:3000/api/book/${id}/reviews`)
      .then(res => res.json())
      .then(data => setReviews(data))
      .catch(err => console.error('Failed to load reviews:', err));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    try {
      const res = await fetch(`http://localhost:3000/api/book/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: reviewText,
          rating,
          username: user?.username || 'Anonymous'
        })
      });

      const data = await res.json();

      if (res.ok) {
        setReviews(prev => [...prev, data.review]);
        setReviewText('');
        setRating(0);
      } else {
        alert(data.message || 'Failed to add review');
      }
    } catch (err) {
      console.error("Review submit error:", err);
      alert("Failed to submit review");
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;

    try {
      const res = await fetch(`http://localhost:3000/api/review/${reviewId}`, {
        method: 'DELETE'
      });

      const data = await res.json();

      if (res.ok) {
        setReviews(prev => prev.filter(r => r._id !== reviewId));
      } else {
        alert(data.message || 'Failed to delete review.');
      }
    } catch (err) {
      console.error("Delete review error:", err);
      alert("Failed to delete review.");
    }
  };

  const startEdit = (index) => {
    setEditIndex(index);
    setReviewText(reviews[index].content);
    setRating(reviews[index].rating || 0);
  };

  const submitEdit = async (reviewId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/review/${reviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: reviewText, rating })
      });

      const data = await res.json();

      if (res.ok) {
        const updatedReviews = [...reviews];
        updatedReviews[editIndex].content = reviewText;
        updatedReviews[editIndex].rating = rating;
        setReviews(updatedReviews);
        setEditIndex(null);
        setReviewText('');
        setRating(0);
      } else {
        alert(data.message || 'Failed to update review.');
      }
    } catch (err) {
      console.error("Update error:", err);
      alert("Update failed.");
    }
  };

  if (!book) return <p className="text-center mt-5 text-white fs-1 bg-dark">Loading book...</p>;

  return (
    <div className="container mt-4 bg-light rounded-4 pt-3 pb-4">
      <Link to="/dashboard" className="btn btn-outline-primary mb-3">⬅ Back to Dashboard</Link>

      <div className="row mb-4">
       <div className="col-md-5 d-flex align-items-center justify-content-center bg-secondary rounded-4 p-3" style={{ minHeight: '320px' }}>
          <img
            src={book.coverImage ? `http://localhost:3000${book.coverImage}` : 'assets/books.jpg'}
            alt={book.title}
            className="img-fluid shadow"
            style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', borderRadius: '12px' }}
          />
        </div>

        <div className="col-md-7">
          <h2>{book.title}</h2>
          <h5 className="text-muted">{book.author}</h5>
          <p><strong>Genre:</strong> {book.genre}</p>
          <p>{book.description || "No description."}</p>

          {/* ✅ Buy Now Button */}
          {book.buyLink && (
            <a
              href={book.buyLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-success mt-3"
            >
            Buy Now
            </a>
          )}
        </div>
      </div>

      {/* Review Form */}
      <div className="card mb-4">
        <div className="card-header">💬 Add a Review</div>
        <div className="card-body">
          {user ? (
            <form onSubmit={editIndex !== null ? () => submitEdit(reviews[editIndex]._id) : submitReview}>
              <textarea
                className="form-control mb-2"
                rows="3"
                placeholder="Write your review..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              <input
                type="number"
                className="form-control mb-2"
                min="0"
                max="5"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                placeholder="Rating (0–5)"
              />
              <button type="submit" className="btn btn-primary">
                {editIndex !== null ? 'Update Review' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <p>Please login to add a review.</p>
          )}
        </div>
      </div>

      {/* Review List */}
      <div className="card">
        <div className="card-header">📢 Reviews</div>
        <ul className="list-group list-group-flush">
          {reviews.length === 0 && (
            <li className="list-group-item text-muted">No reviews yet.</li>
          )}
          {reviews.map((rev, index) => (
            <li key={rev._id || index} className="list-group-item">
              <div>
                <strong>{rev.user?.username || rev.username || 'Anonymous'}</strong>:
                <span className="ms-2">{rev.content || rev.text}</span>
                {rev.rating !== undefined && (
                  <span className="text-warning ms-2">⭐ {rev.rating}</span>
                )}
              </div>
              {user?.username === rev.user?.username && (
                <div className="mt-1">
                  <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => startEdit(index)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteReview(rev._id)}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default BookDetail;