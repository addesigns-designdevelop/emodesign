// src/components/GradientPreview.jsx
import React from 'react';
import '../styles/GradientPreview.css';

const GradientPreview = ({ 
  gradientType,
  angle,
  colorStops,
  isAnimating,
  animationDuration,
  animationType
}) => {
  // Generate the gradient string
  const generateGradientString = () => {
    if (gradientType === 'linear') {
      // Create linear gradient with all color stops at their positions
      const stops = colorStops.map(stop => `${stop.color} ${stop.position}%`).join(', ');
      return `linear-gradient(${angle}deg, ${stops})`;
    } else if (gradientType === 'radial') {
      // Create radial gradient with all colors
      const stops = colorStops.map(stop => stop.color).join(', ');
      return `radial-gradient(circle, ${stops})`;
    }
    // Fallback
    return `linear-gradient(${angle}deg, ${colorStops[0].color} 0%, ${colorStops[colorStops.length - 1].color} 100%)`;
  };

  const gradientString = generateGradientString();

  return (
    <div 
      className={`gradient-preview ${isAnimating ? 'animated' : ''}`}
      style={{
        background: gradientString,
        transition: 'background 0.3s ease',
        ...(isAnimating && {
          animation: `${animationType} ${animationDuration}s infinite alternate`,
          backgroundSize: '400% 400%'
        })
      }}
    >
      {/* Optional: Show "Animating" text when animation is active */}
      {isAnimating && (
        <div className="animation-overlay">
          <span>🔄 Animating...</span>
        </div>
      )}
    </div>
  );
};

export default GradientPreview;