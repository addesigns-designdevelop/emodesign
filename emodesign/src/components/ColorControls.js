// src/components/ColorControls.jsx
import React from 'react';
import '../styles/ColorControls.css';

const ColorControls = ({ 
  colorStops, 
  setColorStops, 
  gradientType,
  onRemoveColorStop, // ← This is the correct prop name
  onColorChange
}) => {
  const handlePositionChange = (index, newPosition) => {
    const newStops = [...colorStops];
    newStops[index].position = newPosition;
    setColorStops(newStops.sort((a, b) => a.position - b.position));
  };

  return (
    <div className="color-controls">
      <h2>Color Stops</h2>
      {colorStops.map((stop, index) => (
        <div key={index} className="color-stop">
          <label>Color {index + 1}:</label>
          <input
            type="color"
            value={stop.color}
            onChange={(e) => onColorChange(index, e.target.value)}
          />
          <span>{stop.color}</span>
          {colorStops.length > 2 && (
            <button
              onClick={() => onRemoveColorStop(index)}
              className="remove-color-button"
            >
              Remove
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default ColorControls;