// src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>✪Emodesign</h3>
          <p>Transform your emotions into beautiful gradients</p>
          <div className="stars">
            <img src='images/star.png' alt=''></img>
             <img src='images/star.png' alt=''></img>
              <img src='images/star.png' alt=''></img>
              <img src='images/star.png' alt=''></img>
              <img src='images/star.png' alt=''></img>
              
          </div>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/generator">Generator</Link></li>
            <li><Link to="/gallery">Gallery</Link></li>
            <li><Link to="/saved">Saved</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Resources</h4>
          <ul>
            <li><Link to="/about">About</Link></li>
            {/* <li><a href="/help">Help Center</a></li>
            <li><a href="/tutorials">Tutorials</a></li> */}
            <li><a href="/api">API</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <ul>
            <li><a href="mailto:adesewadesigns99@gmail.com">adesewadesigns99@gmail.com</a></li>
            <li><a href="tel:+1234567890"> +234 808 150 9587</a></li>
            <li><a href="/support">Support</a></li>
          </ul>
            <div className="social-links">
            <a href="https://wa.me/2348081509587" aria-label="WhatsApp" target='blank'>
              <img src='images/icon1.png' alt="WhatsApp" className="social-icon" />
            </a>
            <a href="https://www.instagram.com/adesewa_designs?igsh=MThwcDV6MGwwcTR2Yw==" aria-label="Instagram" target='blank'> 
              <img src='images/icon3.png' alt="Instagram" className="social-icon" />
            </a>
            <a href="https://www.linkedin.com/in/adeleke-adesewa-33871b334?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" aria-label="Facebook" target='blank'>
              <img src='images/icon2.png' alt="Facebook" className="social-icon" />
            </a>
          </div>
         </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Emodesign - Mood Mixer. All rights reserved.</p>
        <div className="footer-links">
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Service</a>
          <a href="/cookies">Cookie Policy</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;