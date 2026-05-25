import React, { useState, useEffect } from 'react';
import { getMyGradients, deleteGradient } from '../services/api';
import '../styles/SavedPage.css';

const SavedPage = () => {
  const [gradients, setGradients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSavedGradients();
  }, []);

  const loadSavedGradients = async () => {
    try {
      const savedGradients = await getMyGradients();
      setGradients(savedGradients);
    } catch (error) {
      console.error('Error loading gradients:', error);
      const fallback = JSON.parse(localStorage.getItem('savedGradients') || '[]');
      setGradients(fallback);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this gradient?')) return;
    try {
      await deleteGradient(id);
      setGradients(prev => prev.filter(g => g.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete gradient.');
    }
  };

  const handleUseGradient = (gradient) => {
    localStorage.setItem('selectedPreset', JSON.stringify({
      type: gradient.direction,
      angle: gradient.angle,
      stops: gradient.colors.map((color, i) => ({
        color,
        position: i === 0 ? 0 : 100
      }))
    }));
    window.location.href = '/generator';
  };

  // 🔥 Unified export handler
  const handleExport = (gradient, format) => {
    if (format === 'css') {
      navigator.clipboard.writeText(`background: ${gradient.css_code};`);
      return; // No alert — silent success (you can add toast later)
    }

    if (format === 'svg') {
      const width = 800;
      const height = 600;
      let x1, y1, x2, y2;

      // Simple direction mapping (good enough for linear/radial)
      if (gradient.direction.includes('linear')) {
        const angle = gradient.css_code.match(/(\d+)deg/)?.[1] || 90;
        const rad = (angle - 90) * Math.PI / 180;
        x1 = 0.5 + Math.cos(rad) * 0.5;
        y1 = 0.5 + Math.sin(rad) * 0.5;
        x2 = 0.5 - Math.cos(rad) * 0.5;
        y2 = 0.5 - Math.sin(rad) * 0.5;
      } else {
        x1 = 0.5; y1 = 0.5; x2 = 1; y2 = 1; // radial fallback
      }

      const stops = gradient.colors.map((color, i) =>
        `<stop offset="${Math.round((i / (gradient.colors.length - 1)) * 100)}%" stop-color="${color}" />`
      ).join('');

      const svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
          <defs>
            <linearGradient id="g${gradient.id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
              ${stops}
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#g${gradient.id})" />
        </svg>
      `.trim();

      const blob = new Blob([svgContent], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `gradient-${gradient.name?.replace(/\s+/g, '_') || 'unnamed'}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return (
      <div className="saved-container">
        <h1>Mine</h1>
        <p>Loading your saved gradients...</p>
      </div>
    );
  }

  return (
    <div className="saved-container">
      <h1>Mine</h1>
      <p>Your saved gradients — ready to reuse, edit, or share.</p>

      {gradients.length === 0 ? (
        <div className="empty-state">
          <p>You haven’t saved any gradients yet.</p>
          <p><a href="/generator">Create your first gradient →</a></p>
        </div>
      ) : (
        <div className="saved-grid">
          {gradients.map((gradient) => (
            <div key={gradient.id} className="gradient-card">
              <div
                className="gradient-preview"
                style={{ background: gradient.css_code }}
              />
              <div className="gradient-info">
                <h3>{gradient.name}</h3>
                <p>Created: {new Date(gradient.created_at).toLocaleDateString()}</p>

                {/* ✅ Clean action row: Use | Export (dropdown) | Delete */}
                <div className="gradient-actions">
                  <button
                    className="use-gradient-btn"
                    onClick={() => handleUseGradient(gradient)}
                  >
                    Use This Gradient
                  </button>

            

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(gradient.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPage;