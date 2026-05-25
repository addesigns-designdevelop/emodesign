// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Homepage from './pages/HomePage';
import GalleryPage from './pages/GalleryPage';
import GeneratorPage from './pages/GeneratorPage';
import SavedPage from './pages/SavedPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Navigation from './components/Navigation';
import FloatingMenu from './components/FloatingMenu';
import ForgotPasswordPage from './pages/ForgotPassword';
import ResetPasswordPage from './pages/ResetPassword';
import Footer from './components/Footer';
import './App.css';

// ✅ Scroll to top on route change (added inside App)
function ScrollToTop() {
  const location = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return null;
}

// ✅ Updated Protected Route to work with Django tokens
function App() {
  // ✅ Updated authentication check to work with Django JWT
  const isLoggedIn = () => {
    // Check both systems: your existing one AND Django tokens
    const session = localStorage.getItem('userSession');
    if (session) {
      const user = JSON.parse(session);
      if (user.isLoggedIn) return true;
    }
    
    // Also check Django JWT tokens
    const djangoToken = localStorage.getItem('access_token');
    return !!djangoToken;
  };

  // ✅ Updated Protected Route Component
  const ProtectedRoute = ({ children }) => {
    return isLoggedIn() ? children : <Navigate to="/login" />;
  };

  return (
    <Router>
      <div className="App">
        <Navigation />

        {/* ✅ Add scroll-to-top here */}
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/generator" element={
            <ProtectedRoute>
              <GeneratorPage />
            </ProtectedRoute>
          } />
          <Route path="/saved" element={
            <ProtectedRoute>
              <SavedPage />
            </ProtectedRoute>
          } />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        </Routes>
          <FloatingMenu/>
        <Footer />
      </div>
    </Router>
  );
}

export default App;