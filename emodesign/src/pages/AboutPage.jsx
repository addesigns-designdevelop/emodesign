import React from 'react';
import '../styles/AboutPage.css';

const AboutPage = () => {
  return (
    <div className="about-page">
      <div className="about-container">
        <h1>✪Emodesign⪧<span>BY ADESEWA</span></h1>
        
        <section className="about-content">
          <div className="about-text">
            <p>
              I am a passionate graphic designer exploring the world of frontend development. 
              This gradient generator and mood mixer combines my love for vibrant, cool colors with my growing 
              coding skills, all I had in mind was creativity.
            </p>
            <p>
              The tool allows users to create beautiful gradients that match their mood or 
              design aesthetic, with easy-to-use controls and immediate CSS output, and easy export functions.
              It is useful for graphic designers and developers, any other person can enjoy using this website.
            </p>
            
            {/* ✅ EXPANDABLE TECH STACK */}
            <div className="tech-stack">
              <h2>Tech Stack</h2>
              <ul>
                {/* Frontend */}
                <li>React.js</li>
                <li>JavaScript</li>
                <li>CSS3</li>
                <li>HTML5</li>
                
                {/* Backend */}
                <li>Python</li>
                <li>Django</li>
                <li>Django REST Framework</li>
                <li>SQLite</li>
                <li>JWT Authentication</li>
                
                {/* Tools */}
                <li>Git & GitHub</li>
                <li>CORS</li>
              </ul>
            </div>
          </div>

          {/* ✅ CENTERED PROFILE IMAGE */}
          <div className="profile-container">
            <img src="images/Me.jpg" alt="Adeleke Adesewa" className="profile-image" />
          </div>
        </section>
        
        {/* ✅ COLORFUL FEATURE CARDS (Your Original Design) */}
        <section className="features-section">
          <div className="features-grid">
            <div className="feature-item-a">
              <h3>Real-time Preview</h3>
              <p>See your gradient changes instantly<br />and animations</p>
            </div>
            <div className="feature-item-b">
              <h3>Multiple Gradient Types</h3>
              <p>Linear, radial, Conic gradients</p>
            </div>
            <div className="feature-item-c">
              <h3>Save & Export</h3>
              <p>Save your favorite gradients<br />and copy CSS codes</p>
            </div>
            <div className="feature-item-d">
              <h3>Responsive Design</h3>
              <p>Works on all device sizes</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;