import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          {/* Section Logo et Description */}
          <div className="footer-section">
            <div className="footer-logo">
              <span className="logo-icon">🌾</span>
              <span className="logo-text">AgriConnect</span>
            </div>
            <p className="footer-description">
              Connecter les producteurs et les commerçants pour une agriculture 
              plus transparente et durable.
            </p>
            <div className="social-links">
              <a href="#" className="social-link">📘</a>
              <a href="#" className="social-link">🐦</a>
              <a href="#" className="social-link">📷</a>
              <a href="#" className="social-link">💼</a>
            </div>
          </div>

          {/* Section Liens Rapides */}
          <div className="footer-section">
            <h3>Liens Rapides</h3>
            <ul className="footer-links">
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/marketplace">Marketplace</Link></li>
              <li><Link to="/e-learning">E-Learning</Link></li>
              <li><Link to="/ai-consultation">IA Conseil</Link></li>
            </ul>
          </div>

          {/* Section Services */}
          <div className="footer-section">
            <h3>Services</h3>
            <ul className="footer-links">
              <li><a href="#">Pour les Producteurs</a></li>
              <li><a href="#">Pour les Commerçants</a></li>
              <li><a href="#">Formation</a></li>
              <li><a href="#">Support</a></li>
            </ul>
          </div>

          {/* Section Contact */}
          <div className="footer-section">
            <h3>Contact</h3>
            <div className="contact-info">
              <p>📧 contact@agriconnect.com</p>
              <p>📞 +33 1 23 45 67 89</p>
              <p>📍 123 Rue de l'Agriculture, 75001 Paris</p>
            </div>
          </div>
        </div>

        {/* Section Copyright */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p>&copy; 2024 AgriConnect. Tous droits réservés.</p>
            <div className="footer-bottom-links">
              <a href="#">Politique de confidentialité</a>
              <a href="#">Conditions d'utilisation</a>
              <a href="#">Mentions légales</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;