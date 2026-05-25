// src/pages/GalleryPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 🔥 Import useNavigate
import { getPublicGallery, deleteGradient } from '../services/api';
import '../styles/GalleryPage.css';

const GalleryPage = () => {
  const [gradients, setGradients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(''); // 🔥 Search state

  const navigate = useNavigate(); // 🔥 Initialize navigate

  useEffect(() => {
    loadPublicGradients();
  }, []);

  const loadPublicGradients = async () => {
    try {
      const publicGradients = await getPublicGallery();
      setGradients(publicGradients);
    } catch (error) {
      console.error('Error loading public gradients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this gradient?')) return;

    try {
      await deleteGradient(id);
      setGradients(prev => prev.filter(g => g.id !== id)); // ✅ Visual update (card disappears)
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete gradient.'); // Alert only on failure
    }
  };

  // 🔥 Handle editing a gradient
  const handleEditGradient = (gradient) => {
    // Store the gradient data in localStorage for the Generator page
    localStorage.setItem('editingGradient', JSON.stringify(gradient));
    // Navigate to the Generator page
    navigate('/generator');
  };

  // 🔥 Filter gradients based on search query (case-insensitive, by name)
  const filteredGradients = gradients.filter(gradient =>
    gradient.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false
  );

  if (loading) {
    return (
      <div className="gallery-container">
        <h1>Public Gallery</h1>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="gallery-container">
      <h1>Public Gallery</h1>

      {/* 🔍 Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search gradients by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="gallery-grid">
        {filteredGradients.length === 0 ? (
          <div className="empty-state">
            <p>
              {searchQuery
                ? `No gradients found matching "${searchQuery}"`
                : 'No gradients yet. Create one in the Generator!'}
            </p>
          </div>
        ) : (
          filteredGradients.map((gradient) => (
            <div key={gradient.id} className="gradient-card">
              <div
                className="gradient-preview"
                style={{
                  backgroundImage: gradient.css_code || 'linear-gradient(90deg, #f0f0f0, #e0e0e0)'
                }}
              />
              <div className="gradient-info">
                <h3>{gradient.name || 'Untitled'}</h3>
                <p>by {gradient.user?.username || 'Unknown'}</p>
              </div>
              {/* Action Buttons */}
              <div className="gradient-actions">
                <button
                  className="copy-button"
                  onClick={() => {
                    navigator.clipboard.writeText(`background: ${gradient.css_code};`);
                    // Optional: Provide non-blocking feedback like a toast
                    // alert('CSS copied to clipboard!'); // Removing this alert as requested earlier
                  }}
                >
                CSS code
                </button>
                {/*  Edit Button */}
                <button
                  className="edit-button" // Add a class for potential styling
                  onClick={() => handleEditGradient(gradient)}
                >
                   Edit
                </button>
                <button
                  className="delete-button"
                  onClick={() => handleDelete(gradient.id)}
                >
                 Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default GalleryPage;