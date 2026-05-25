// src/components/Navigation.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Navigation.css';

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // Check if user is logged in (using Django JWT tokens)
  const isLoggedIn = () => {
    const accessToken = localStorage.getItem('access_token');
    return !!accessToken;
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
    closeMenu();
    alert('You have been logged out successfully!');
  };

  const loggedIn = isLoggedIn();

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={closeMenu}>✪Emodesign</Link>
        
        {/* Hamburger Icon for Mobile */}
        <button 
          className="hamburger-menu"
          onClick={toggleMenu}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          <span className={`h-line ${isMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${isMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${isMenuOpen ? 'open' : ''}`}></span>
        </button>

        {/* Navigation Menu */}
        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <li><Link to="/" onClick={closeMenu}>Home</Link></li>
          <li><Link to="/gallery" onClick={closeMenu}>Gallery</Link></li>
          
          {loggedIn && <li><Link to="/generator" onClick={closeMenu}>Generator</Link></li>}
          {loggedIn && <li><Link to="/saved" onClick={closeMenu}>Mine</Link></li>}
          
          <li><Link to="/about" onClick={closeMenu}>About</Link></li>
          
          {loggedIn ? (
            <li>
              <button 
                className="logout-button" 
                onClick={handleLogout}
              >
                Log Out
              </button>
            </li>
          ) : (
            <>
              <li><Link to="/login" onClick={closeMenu}>Log In</Link></li>
              <li><Link to="/register" onClick={closeMenu}>Register</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;