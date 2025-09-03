import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './form.css';

const genres = [
  "Fiction", "Thriller", "Romance", "Fantasy", "Biography",
  "Science Fiction", "Classic", "Philosophy", "Self-help", "Adventure"
];

const Register = () => {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    preferences: [],
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!form.username) {
      newErrors.username = "Username is required.";
    } else if (!/^[A-Za-z]+$/.test(form.username)) {
      newErrors.username = "Username should contain only letters without spaces.";
    }

    if (!form.email) {
      newErrors.email = "Email is required.";
    } else if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(form.email)) {
      newErrors.email = "Invalid email format.";
    }

    if (!form.password || form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (!form.preferences || form.preferences.length === 0) {
      newErrors.preferences = "Please select at least one genre.";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setForm(prev => ({
        ...prev,
        preferences: checked
          ? [...prev.preferences, value]
          : prev.preferences.filter(item => item !== value),
      }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/api/register", {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      alert(data.message);
    } catch (err) {
      console.error(err);
      alert("Registration failed.");
    }
  };

  return (
    <form className="form-wrapper" onSubmit={handleSubmit} noValidate>
      <h2 className="text-center mb-4">Register</h2>

      <input
        type="text"
        name="username"
        className="form-control mb-1"
        placeholder="Username"
        onChange={handleChange}
        value={form.username}
      />
      {errors.username && <div className="text-danger mb-2">{errors.username}</div>}

      <input
        type="email"
        name="email"
        className="form-control mb-1"
        placeholder="Email"
        onChange={handleChange}
        value={form.email}
      />
      {errors.email && <div className="text-danger mb-2">{errors.email}</div>}

      <input
        type="password"
        name="password"
        className="form-control mb-1"
        placeholder="Password"
        onChange={handleChange}
        value={form.password}
      />
      {errors.password && <div className="text-danger mb-2">{errors.password}</div>}

      <label className="fw-bold mt-2">Favorite genres:</label>
      <div className="form-check mb-2">
        {genres.map((genre) => (
          <div key={genre} className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              value={genre}
              onChange={handleChange}
              id={genre}
              name="preferences"
            />
            <label className="form-check-label" htmlFor={genre}>{genre}</label>
          </div>
        ))}
      </div>
      {errors.preferences && <div className="text-danger mb-2">{errors.preferences}</div>}

      <button className="btn btn-primary w-100 mt-3" type="submit">Register</button>

      <p className="text-center mt-3">
        <Link to="/login">Already have an account? Login</Link>
      </p>
    </form>
  );
};

export default Register;