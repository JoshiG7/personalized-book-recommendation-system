import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddBook = () => {
  const [form, setForm] = useState({
    title: '',
    author: '',
    genre: '',
    description: '',
    buyLink: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.genre || !form.author) {
      setError("Title, Author, and Genre are required.");
      return;
    }

    if (!user || user.email !== 'joshy.gaurav007@gmail.com') {
      setError("Unauthorized. Only admin can add books.");
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('author', form.author);
    formData.append('genre', form.genre);
    formData.append('description', form.description);
    formData.append('buyLink', form.buyLink);
    formData.append('email', user.email);

    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const res = await fetch('http://localhost:3000/api/books', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Book added successfully!");
        navigate('/admin/dashboard');
      } else {
        setError(data.message || "Failed to add book.");
      }
    } catch (err) {
      console.error(err);
      setError("Server error occurred.");
    }
  };

  return (
    <div className="container mt-4 shadow">
      <form onSubmit={handleSubmit} className="mx-auto bg-light rounded-4 p-4" style={{ maxWidth: '500px' }}>
        <h2 className="text-center p-4">➕ Add New Book</h2>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            name="title"
            type="text"
            className="form-control"
            onChange={handleChange}
            value={form.title}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Author</label>
          <input
            name="author"
            type="text"
            className="form-control"
            onChange={handleChange}
            value={form.author}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Genre</label>
          <input
            name="genre"
            type="text"
            className="form-control"
            onChange={handleChange}
            value={form.genre}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            rows="3"
            onChange={handleChange}
            value={form.description}
            required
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
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Upload Cover Image</label>
          <input
            type="file"
            accept="image/*"
            className="form-control"
            onChange={handleImageChange}
            required
          />
        </div>

        {imageFile && (
          <div className="mb-3 text-center">
            <img
              src={URL.createObjectURL(imageFile)}
              alt="Preview"
              style={{ height: '150px', objectFit: 'cover' }}
            />
          </div>
        )}

        <button type="submit" className="btn btn-success w-100 mb-2">Add Book</button>
      </form>
    </div>
  );
};

export default AddBook;