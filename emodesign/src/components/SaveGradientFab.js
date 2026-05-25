// src/components/SaveGradientFab.jsx
import React, { useState } from 'react';
import '../styles/SaveGradientFab.css';

const SaveGradientFab = ({ gradientData, onGradientSaved }) => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('My Gradient');
  const [isPublic, setIsPublic] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleSave = async () => {
    const token = localStorage.getItem('access_token');
    console.log('Token present?', !!token);
    if (!token) {
      alert('❌ No auth token! Please log out and log in again.');
      window.location.href = '/login';
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/gradients/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: name || 'Untitled Gradient',
          colors: gradientData.colors,
          direction: gradientData.direction || 'linear',
          angle: gradientData.angle || 90,
          css_code: gradientData.cssCode,
          is_public: isPublic,
          description: gradientData.description || ''
        })
      });

      const result = await response.json();
      console.log('Save response:', result);

      if (response.ok) {
        alert('✅ Gradient saved successfully!');
        if (onGradientSaved) onGradientSaved();
        setShowModal(false);
      } else {
        alert(`❌ Save failed: ${result.detail || result.message || 'Server error'}`);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      alert('Network error — check Django server logs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setShowModal(true)}
        className="fab"
        aria-label="Save gradient"
      >
        +
      </button>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="save-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Save Gradient</h3>
            
            <input
              type="text"
              placeholder="Gradient name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="modal-input"
            />
            
            <label className="modal-label">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              Make public (share in gallery)
            </label>

            <div className="modal-buttons">
              <button 
                onClick={() => setShowModal(false)}
                className="btn-cancel"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave} 
                disabled={loading}
                className="btn-save"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </> 
  );
};

export default SaveGradientFab;