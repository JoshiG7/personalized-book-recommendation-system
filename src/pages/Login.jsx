import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './form.css';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const validate = () => {
    const newErrors = {};

    if (!form.email) {
      newErrors.email = "Email is required.";
    } else if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(form.email)) {
      newErrors.email = "Invalid email format.";
    }

    if (!form.password) {
      newErrors.password = "Password is required.";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (res.ok) {
        login(data.user); // Save user in context
        if (data.user.email === "joshy.gaurav007@gmail.com") {
          navigate("/admin/dashboard");
        } else {
          navigate("/dashboard");
        }
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Login failed.");
    }
  };

  return (
    <form className="form-wrapper" onSubmit={handleSubmit} noValidate>
      <h2 className="text-center mb-4">Login</h2>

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

      <button className="btn btn-primary w-100" type="submit">Login</button>
      <p className="text-center mt-3">
        <Link to="/register">Don't have an account? Register</Link>
      </p>
    </form>
  );
};

export default Login;