import React from 'react';
import '../styles/HomePage.css';

const HomePage = () => {
  return (
    <div className="homepage">
      {/* 1. HERO: Only the Logo */}
      <div className="hero-section">
        <img 
        src="images/706.png" alt=""
          alt="Emodesign Logo" 
          className="hero-logo" 
        />
      </div>

      {/* 2. INTRO: Title, Subtitle & Buttons */}
      <div className="intro-section">
        <h1 className="intro-title">Gradient Generator</h1>
        <p className="intro-subtitle">Transform your mood into beautiful gradients</p>
        
        <div className="cta-buttons">
          <a href="/generator" className="btn primary-btn">Start Creating</a>
          <a href="/gallery" className="btn secondary-btn">View Gallery</a>
        </div>
      </div>

      {/* 3. FEATURES: Your 3 Cards */}
      <div className="features">
        <div className="feature-card">
          <h3>Easy to Use</h3>
          <p>Create stunning gradients with simple controls</p>
        </div>
        <div className="feature-card">
          <h3>Copy & Paste</h3>
          <p>Get CSS code ready to use in your projects</p>
        </div>
        <div className="feature-card">
          <h3>Save Favorites</h3>
          <p>Keep track of your favorite gradient combinations</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;