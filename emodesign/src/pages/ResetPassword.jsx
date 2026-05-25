import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/RegisterPage.css'; // Reuse the same styles!

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    
    if (password !== confirm) {
      return setErr('Passwords do not match');
    }
    
    setLoading(true);
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/auth/reset-password/${token}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          password: password, 
          confirm_password: confirm 
        })
      });
      const data = await res.json();
      
      if (res.ok) {
        setMsg('✅ Password reset successful! Redirecting...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setErr(data.error || 'Invalid or expired token');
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
        <h2>New Password</h2>
        
        {msg && <p className="success-message" style={{color:'#22c55e', textAlign:'center'}}>{msg}</p>}
        {err && <p className="error-message">{err}</p>}
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <input
              type="password"
              id="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength="6"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirm">Confirm Password</label>
            <input
              type="password"
              id="confirm"
              className="form-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          
          <button type="submit" className="register-btn" disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;