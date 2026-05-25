// src/pages/GeneratorPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GradientPreview from '../components/GradientPreview'; // Assuming this component just renders the background
import ColorControls from '../components/ColorControls';
import SaveGradientFab from '../components/SaveGradientFab';
import '../styles/GeneratorPage.css';

const GeneratorPage = () => {
  const navigate = useNavigate();

  const [gradientType, setGradientType] = useState('linear');
  const [angle, setAngle] = useState(90);
  const [colorStops, setColorStops] = useState([
    { color: '#667eea', position: 0 },
    { color: '#764ba2', position: 100 }
  ]);

  // 🔥 NEW: Preview size controls
  const [previewSize, setPreviewSize] = useState('square');
  const [customWidth, setCustomWidth] = useState(300);
  const [customHeight, setCustomHeight] = useState(300);

  const getPreviewDimensions = () => {
    if (previewSize === 'square') return { width: 300, height: 300 };
    if (previewSize === 'landscape') return { width: 480, height: 270 }; // 16:9
    if (previewSize === 'portrait') return { width: 270, height: 480 }; // 9:16
    if (previewSize === 'custom') return { width: customWidth, height: customHeight };
    return { width: 300, height: 300 };
  };

  const { width: previewWidth, height: previewHeight } = getPreviewDimensions();

  // Load preset if selected from gallery
 useEffect(() => {
  // 🔥 1. Try to load editing gradient
  const editingDataStr = localStorage.getItem('editingGradient');
  if (editingDataStr) {
    try {
      const grad = JSON.parse(editingDataStr);

      // Set basic fields
      setGradientType(grad.direction || 'linear');
      setAngle(grad.angle || 90);
      // Optional: set description/name if needed

      // 🔥 RECONSTRUCT colorStops from 'colors' array
      // If only 2 colors → assume 0% and 100%
      // If more colors → distribute evenly (0%, 33%, 66%, 100%, etc.)
      const colors = grad.colors || [];
      let stops = [];

      if (colors.length === 0) {
        stops = [
          { color: '#667eea', position: 0 },
          { color: '#764ba2', position: 100 }
        ];
      } else if (colors.length === 1) {
        stops = [
          { color: colors[0], position: 0 },
          { color: '#000000', position: 100 } // fallback
        ];
      } else {
        // Distribute positions evenly
        stops = colors.map((color, i) => ({
          color: color || '#000',
          position: (i / (colors.length - 1)) * 100
        }));
      }

      setColorStops(stops);
      console.log('[Edit Load] Using colors:', colors, '→ stops:', stops);

      // ✅ Clean up
      localStorage.removeItem('editingGradient');
      return;
    } catch (e) {
      console.error('Failed to parse editing gradient:', e);
    }
  }

  // 🔥 2. Fallback: load preset (your existing logic)
  const selectedPreset = localStorage.getItem('selectedPreset');
  if (selectedPreset) {
    const preset = JSON.parse(selectedPreset);
    setGradientType(preset.type);
    setAngle(preset.angle);
    setColorStops(preset.stops);
    localStorage.removeItem('selectedPreset');
  }
}, []);

  const handleAddColorStop = () => {
    const newColor = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
    const newPosition = Math.floor(Math.random() * 100);
    const newStop = { color: newColor, position: newPosition };
    setColorStops([...colorStops, newStop].sort((a, b) => a.position - b.position));
  };

  const handleRemoveColorStop = (index) => {
    if (colorStops.length > 2) {
      const newStops = colorStops.filter((_, i) => i !== index);
      setColorStops(newStops);
    }
  };

  const handleColorChange = (index, newColor) => {
    const newStops = [...colorStops];
    newStops[index].color = newColor;
    setColorStops(newStops);
  };

  // Calculate accessibility contrast
  const calculateContrastRatio = (color1, color2) => {
    const getLuminance = (hex) => {
      const rgb = parseInt(hex.replace('#', ''), 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = rgb & 0xff;
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    };

    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);
    const ratio = (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
    return ratio;
  };

  // Generate color palette
  const generateColorPalette = () => [
    colorStops[0].color,
    '#ffffff',
    '#000000',
    colorStops[colorStops.length - 1].color,
    '#f0f0f0'
  ];

  // 🔥 NEW: Get gradient string based on type
  const getGradientString = () => {
    const base = colorStops.map(stop => `${stop.color} ${stop.position}%`).join(', ');

    switch (gradientType) {
      case 'conic':
        return `conic-gradient(from ${angle}deg, ${base})`;

      case 'repeating-linear':
        return `repeating-linear-gradient(${angle}deg, ${base})`;

      case 'repeating-radial':
        return `repeating-radial-gradient(circle at 50% 50%, ${base})`;

      case 'radial':
        return `radial-gradient(circle at 50% 50%, ${base})`;

      case 'linear':
      default:
        return `linear-gradient(${angle}deg, ${base})`;
    }
  };

  // Export functions (updated for dynamic gradient string and size)
  // --- Export Helpers (Placed inside the component) ---
  const handleCopyCSS = () => {
    navigator.clipboard.writeText(`background: ${getGradientString()};`);
    // Optional: show toast later
  };

  const handleExportSVG = () => {
    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${previewWidth}" height="${previewHeight}" viewBox="0 0 ${previewWidth} ${previewHeight}">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
            ${colorStops.map((stop, i) =>
              `<stop offset="${stop.position}%" stop-color="${stop.color}" />`
            ).join('\n          ')}
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#g)" />
      </svg>
    `.trim();

    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gradient_${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPNG = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = previewWidth;
    canvas.height = previewHeight;

    // Draw gradient on canvas
    const gradient = ctx.createLinearGradient(0, 0, 0, previewHeight);
    colorStops.forEach(stop => {
      gradient.addColorStop(stop.position / 100, stop.color);
    });
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, previewWidth, previewHeight);

    // Trigger download
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `gradient_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJPEG = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = previewWidth;
    canvas.height = previewHeight;

    const gradient = ctx.createLinearGradient(0, 0, 0, previewHeight);
    colorStops.forEach(stop => {
      gradient.addColorStop(stop.position / 100, stop.color);
    });
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, previewWidth, previewHeight);

    const url = canvas.toDataURL('image/jpeg', 0.9); // 90% quality
    const link = document.createElement('a');
    link.href = url;
    link.download = `gradient_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const data = {
      name: gradientName || 'Untitled',
      type: gradientType,
      angle,
      colors: colorStops.map(s => s.color),
      positions: colorStops.map(s => s.position),
      css: getGradientString(),
      previewWidth,
      previewHeight,
      createdAt: new Date().toISOString()
    };
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    // Optional: alert("JSON copied!");
  };

  // 🔥 UPDATED Presets to include new gradient types
  const presets = [
    {
      name: 'Dreamy Confidence',
      type: 'linear',
      angle: 90,
      stops: [
        { color: '#667eea', position: 0 },
        { color: '#764ba2', position: 100 }
      ]
    },
    {
      name: 'Energetic Morning',
      type: 'linear',
      angle: 45,
      stops: [
        { color: '#f093fb', position: 0 },
        { color: '#f5576c', position: 100 }
      ]
    },
    {
      name: 'Sunset Halo', // Conic example
      type: 'conic',
      angle: 0,
      stops: [
        { color: '#ff9a9e', position: 0 },
        { color: '#fad0c4', position: 25 },
        { color: '#a1c4fd', position: 50 },
        { color: '#c2e9fb', position: 75 },
        { color: '#667eea', position: 100 }
      ]
    },
    {
      name: 'Neon Ring', // Radial example
      type: 'radial',
      angle: 0,
      stops: [
        { color: '#ff00cc', position: 0 },
        { color: '#3333ff', position: 100 }
      ]
    },
    {
      name: 'Rainbow Stripes', // Repeating example
      type: 'repeating-linear',
      angle: 90,
      stops: [
        { color: '#ff0000', position: 0 },
        { color: '#ffff00', position: 20 },
        { color: '#00ff00', position: 40 },
        { color: '#0000ff', position: 60 },
        { color: '#ff00ff', position: 80 },
        { color: '#ff0000', position: 100 }
      ]
    }
  ];

  const currentGradient = getGradientString(); // Use the dynamic function
  const contrastRatio = calculateContrastRatio(colorStops[0].color, colorStops[1].color);
  const isAccessible = contrastRatio >= 4.5;

  return (
    <div className="generator-container">
      <div className="generator-header">
        <h1>🎨 Mood Mixer</h1>
        <p>Create gradients based on your emotions</p>
      </div>

      <div className="main-content">
        <div className="controls-column">
          <div className="presets-section">
            <h2>Choose a Mood</h2>
            <div className="presets-grid">
              {presets.map((preset, i) => (
                <button
                  key={i}
                  className="preset-button"
                  style={{
                    background: getGradientStringForPreset(preset) // Helper function below
                  }}
                  onClick={() => {
                    setGradientType(preset.type);
                    setAngle(preset.angle);
                    setColorStops(preset.stops);
                  }}
                  aria-label={`Select ${preset.name} gradient`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="gradient-controls">
            <div className="control-group">
              <label>Gradient Type:</label>
              <select
                value={gradientType}
                onChange={(e) => {
                  const newType = e.target.value;
                  setGradientType(newType);

                  // Optional: Reset angle for conic (it uses 'from' differently)
                  if (newType === 'conic') {
                    setAngle(0);
                  }
                }}
              >
                <option value="linear">Linear</option>
                <option value="radial">Radial</option>
                <option value="conic">Conic</option>
                <option value="repeating-linear">Repeating Linear</option>
                <option value="repeating-radial">Repeating Radial</option>
              </select>
            </div>

            {(gradientType === 'linear' || gradientType === 'repeating-linear') && (
              <div className="control-group">
                <label>Angle: {angle}°</label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))}
                />
              </div>
            )}

            {/* 🔥 NEW: Preview Size Control */}
            <div className="control-group">
              <label>Preview Size:</label>
              <select
                value={previewSize}
                onChange={(e) => setPreviewSize(e.target.value)}
              >
                <option value="square">Square (1:1) — 300×300</option>
                <option value="landscape">Landscape (16:9) — 480×270</option>
                <option value="portrait">Portrait (9:16) — 270×480</option>
                <option value="custom">Custom</option>
              </select>

              {previewSize === 'custom' && (
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="number"
                    placeholder="Width"
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Number(e.target.value))}
                    min="100"
                    max="800"
                    style={{ flex: 1 }}
                  />
                  <input
                    type="number"
                    placeholder="Height"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Number(e.target.value))}
                    min="100"
                    max="800"
                    style={{ flex: 1 }}
                  />
                </div>
              )}
            </div>

            <div className="control-group">
              <button className="add-stop-button" onClick={handleAddColorStop}>
                Add Color Stop
              </button>
              <button className="reset-button" onClick={() => {
                setGradientType('linear');
                setAngle(90);
                setColorStops([
                  { color: '#667eea', position: 0 },
                  { color: '#764ba2', position: 100 }
                ]);
                setPreviewSize('square');
                setCustomWidth(300);
                setCustomHeight(300);
              }}>
                Reset Gradient
              </button>
            </div>
          </div>

          <ColorControls
            colorStops={colorStops}
            setColorStops={setColorStops}
            gradientType={gradientType}
            onRemoveColorStop={handleRemoveColorStop}
            onColorChange={handleColorChange}
          />

          <div className="accessibility-info">
            <h3>Accessibility</h3>
            <p>Contrast Ratio: {contrastRatio.toFixed(2)}:1</p>
            <p className={isAccessible ? 'accessible' : 'not-accessible'}>
              {isAccessible ? '✓ WCAG AA Compliant' : '⚠ Low contrast'}
            </p>
          </div>
        </div>

        <div className="preview-column">
          <div className="gradient-preview-container">
            <h2>Gradient Preview</h2>
            <div
              className="gradient-preview"
              style={{
                backgroundImage: currentGradient, // Use the dynamic string
                width: `${previewWidth}px`,
                height: `${previewHeight}px`,
                borderRadius: '8px',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                margin: '0 auto'
              }}
            />
          </div>
        </div>
      </div>

      {/* ... other JSX ... */}

      <div className="designer-tools-section">
        <h2>Designer Tools</h2>

        {/* Existing CSS Code Section */}
        <div className="code-container">
          <h3>CSS Code:</h3>
          <div className="code-display">
            <code className="code-block">
              background: {currentGradient};
            </code>
            <button
              className="copy-button"
              onClick={() => navigator.clipboard.writeText(`background: ${currentGradient};`)}
            >
              📋 Copy CSS
            </button>
          </div>
        </div>

        {/* 🔥 ADD THIS SECTION BACK: CSS Variables */}
        <div className="code-container">
          <h3>CSS Variables:</h3>
          <div className="code-display">
            <code className="code-block">
              {`:root {
            --primary-gradient: ${getGradientString()};
            --gradient-start: ${colorStops[0].color};
            --gradient-end: ${colorStops[colorStops.length - 1].color};
            --gradient-angle: ${angle}deg;
          }`}
            </code>
            <button
              className="copy-button"
              onClick={() => navigator.clipboard.writeText(`:root {
            --primary-gradient: ${getGradientString()};
            --gradient-start: ${colorStops[0].color};
            --gradient-end: ${colorStops[colorStops.length - 1].color};
            --gradient-angle: ${angle}deg;
          }`)}
            >
              📋 Copy Variables
            </button>
          </div>
        </div>
        {/* END OF ADDED SECTION */}

        {/* Existing Palette Section */}
        <div className="palette-section">
          <h3>Color Palette:</h3>
          <div className="palette-display">
            <div className="palette-colors">
              {generateColorPalette().map((color, i) => (
                <div key={i} className="palette-color" style={{ backgroundColor: color }}>
                  <span>{color}</span>
                </div>
              ))}
            </div>
            <button
              className="copy-button"
              onClick={() => navigator.clipboard.writeText(generateColorPalette().join(', '))}
            >
              📋 Copy Palette
            </button>
          </div>
        </div>

        {/* === EXPORT PANEL — Spacious & Professional === */}
        <div className="export-panel">
          <h2>Export & Share</h2>
          <p>Download or copy your gradient for use in design tools, code, or presentations.</p>

          <div className="export-grid">
            {/* PNG */}
            <button
              className="export-card png"
              onClick={handleExportPNG}
              title="Download as PNG (high quality, transparent background)"
            >
              <div className="export-icon">🖼️</div>
              <span className="export-label">PNG</span>
              <small>Lossless • Transparent</small>
            </button>

            {/* JPEG */}
            <button
              className="export-card jpeg"
              onClick={handleExportJPEG}
              title="Download as JPEG (smaller file, no transparency)"
            >
              <div className="export-icon">📷</div>
              <span className="export-label">JPEG</span>
              <small>Compressed • Web-friendly</small>
            </button>

            {/* SVG */}
            <button
              className="export-card svg"
              onClick={handleExportSVG}
              title="Export as SVG (vector, scalable, editable)"
            >
              <div className="export-icon">📐</div>
              <span className="export-label">SVG</span>
              <small>Vector • Editable</small>
            </button>

            {/* CSS */}
            <button
              className="export-card css"
              onClick={handleCopyCSS}
              title="Copy CSS code to clipboard"
            >
              <div className="export-icon">📋</div>
              <span className="export-label">CSS</span>
              <small>Ready for HTML/CSS</small>
            </button>

            {/* JSON */}
            <button
              className="export-card json"
              onClick={handleExportJSON}
              title="Export gradient data as JSON (for dev or reuse)"
            >
              <div className="export-icon">📄</div>
              <span className="export-label">JSON</span>
              <small>Full data • Machine-readable</small>
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Save & Auto-Navigate */}
      <SaveGradientFab
        gradientData={{
          colors: colorStops.map(stop => stop.color),
          direction: gradientType, // Save the type
          angle,
          cssCode: currentGradient, // Save the dynamic string
          description: "Custom Gradient",
          previewWidth, // Optionally save dimensions
          previewHeight
        }}
        onGradientSaved={() => navigate('/gallery')}
      />
    </div>
  );
};

// 🔥 Helper function to generate background string for preset buttons
const getGradientStringForPreset = (preset) => {
    const base = preset.stops.map(stop => `${stop.color} ${stop.position}%`).join(', ');

    switch (preset.type) {
      case 'conic':
        return `conic-gradient(from ${preset.angle}deg, ${base})`;

      case 'repeating-linear':
        return `repeating-linear-gradient(${preset.angle}deg, ${base})`;

      case 'repeating-radial':
        return `repeating-radial-gradient(circle at 50% 50%, ${base})`;

      case 'radial':
        return `radial-gradient(circle at 50% 50%, ${base})`;

      case 'linear':
      default:
        return `linear-gradient(${preset.angle}deg, ${base})`;
    }
};

export default GeneratorPage;