// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api'; 
import { Link } from 'react-router-dom'; 
import '../styles/LoginPage.css';

const LoginPage = () => {
  const [username, setUsername] = useState(''); // ✅ Changed from email to username
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => { // ✅ Replace your current handleSubmit with this
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(username, password); // ✅ This saves tokens automatically
      navigate('/generator');
    } catch (err) {
      setError('Invalid credentials');
      console.error('Login error:', err.response?.data); // ✅ For debugging
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>✪Emodesign</h1>
          <p>Log in to save your gradients</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <p style={{textAlign:'right', marginTop:'0.5rem', fontSize:'0.9rem'}}>
            <Link to="/forgot-password" style={{color:'#007bff', textDecoration:'none'}}>
             Forgot Password?
            </Link>
            </p>
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="login-footer">
          <p>Don't have an account? <a href="/register">Sign up</a></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;