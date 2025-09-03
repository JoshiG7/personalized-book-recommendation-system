import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const EditBook = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const [form, setForm] = useState({
    title: '',
    author: '',
    genre: '',
    description: '',
    coverImage: '',
    buyLink: ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch existing book data
  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/books/${id}`);
        const data = await res.json();
        setForm(data);
        setLoading(false);
      } catch (err) {
        console.error('Fetch failed:', err);
        setError('Failed to load book.');
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user || user.email !== 'joshy.gaurav007@gmail.com') {
      alert('Only admin is allowed to update books.');
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('author', form.author);
    formData.append('genre', form.genre);
    formData.append('description', form.description);
    formData.append('buyLink', form.buyLink);
    formData.append('email', user.email); // Admin check

    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const res = await fetch(`http://localhost:3000/api/books/${id}`, {
        method: 'PUT',
        body: formData
      });

      if (res.ok) {
        alert('✅ Book updated successfully!');
        navigate('/admin/dashboard');
      } else {
        const data = await res.json();
        alert(data.message || 'Update failed.');
      }
    } catch (err) {
      console.error(err);
      alert('Server error during update.');
    }
  };

  if (loading) return <p className="text-center mt-5 text-white fs-1 bg-dark">Loading book...</p>;
  if (error) return <p className="text-center text-danger mt-5">{error}</p>;

  return (
    <div className="container mt-4">
      <form onSubmit={handleSubmit} className="mx-auto shadow p-4 bg-light rounded-4" style={{ maxWidth: '500px' }}>
        <h2 className="mb-4 text-center">✏️ Edit Book</h2>

        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            name="title"
            type="text"
            className="form-control"
            value={form.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Author</label>
          <input
            name="author"
            type="text"
            className="form-control"
            value={form.author}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Genre</label>
          <input
            name="genre"
            type="text"
            className="form-control"
            value={form.genre}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            rows="3"
            value={form.description}
            onChange={handleChange}
          ></textarea>
        </div>

        <div className="mb-3">
          <label className="form-label">Buy Link</label>
          <input
            type="url"
            name="buyLink"
            className="form-control"
            placeholder="e.g. https://www.amazon.in/dp/example"
            value={form.buyLink}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Upload New Cover Image</label>
          <input
            type="file"
            accept="image/*"
            className="form-control"
            onChange={handleImageChange}
          />
          {form.coverImage && !imageFile && (
            <img
              src={`http://localhost:3000${form.coverImage}`}
              alt="Current cover"
              className="img-thumbnail mt-2"
              style={{ height: '150px', objectFit: 'cover' }}
            />
          )}
        </div>

        <button className="btn btn-primary w-100" type="submit">Update Book</button>
      </form>
    </div>
  );
};

export default EditBook;