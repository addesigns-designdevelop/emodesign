import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/FloatingMenu.css';

const FloatingMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const navigate = useNavigate();

  // Show/hide based on scroll position
  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initialize dark mode from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
      setIsDark(true);
    }
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  // ⬆️ Back to Top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsOpen(false);
  };

  // ⚡ Quick Generator
  const goToGenerator = () => {
    navigate('/generator');
    setIsOpen(false);
  };

  // 🎨 Random Gradient
  const randomGradient = () => {
    const presets = [
      { type: 'linear', angle: 90, stops: [{ color: '#667eea', position: 0 }, { color: '#764ba2', position: 100 }] },
      { type: 'linear', angle: 45, stops: [{ color: '#f093fb', position: 0 }, { color: '#f5576c', position: 100 }] },
      { type: 'radial', angle: 0, stops: [{ color: '#ff00cc', position: 0 }, { color: '#3333ff', position: 100 }] },
      { type: 'conic', angle: 0, stops: [{ color: '#ff9a9e', position: 0 }, { color: '#fad0c4', position: 50 }, { color: '#a1c4fd', position: 100 }] }
    ];
    const randomPreset = presets[Math.floor(Math.random() * presets.length)];
    localStorage.setItem('selectedPreset', JSON.stringify(randomPreset));
    navigate('/generator');
    setIsOpen(false);
  };

  // 🌓 Toggle Dark Mode
  const toggleDarkMode = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    if (newMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }
    setIsOpen(false);
  };

  if (!isVisible) return null;

  return (
    <div className={`floating-menu ${isOpen ? 'open' : ''}`}>
      {/* Menu Items */}
      <button className="menu-item top-btn" onClick={scrollToTop} aria-label="Back to top">⬆️</button>
      <button className="menu-item random-btn" onClick={randomGradient} aria-label="Random gradient">🎨</button>
      <button className="menu-item generator-btn" onClick={goToGenerator} aria-label="Go to generator">⚡</button>
      <button className="menu-item theme-btn" onClick={toggleDarkMode} aria-label="Toggle dark mode">
        {isDark ? '☀️' : '🌙'}
      </button>

      {/* Main Trigger Button */}
      <button className="main-btn" onClick={toggleMenu} aria-label="Open quick menu">
        <span className="btn-icon">✨</span>
      </button>
    </div>
  );
};

export default FloatingMenu;