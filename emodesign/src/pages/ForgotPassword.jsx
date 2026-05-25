import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/RegisterPage.css'; // Reuse the same styles!

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg(''); setLoading(true);
    
    try {
      const res = await fetch('http://127.0.0.1:8000/api/auth/request-reset/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (res.ok) {
        setMsg('✅ Check your Django terminal for the reset link!');
      } else {
        setErr(data.error || 'Something went wrong');
      }
    } catch {
      setErr('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2>Reset Password</h2>
        
        {msg && <p className="success-message" style={{color:'#22c55e', textAlign:'center'}}>{msg}</p>}
        {err && <p className="error-message">{err}</p>}
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          
          <button type="submit" className="register-btn" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        
        <p className="register-footer">
          <Link to="/login">← Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;