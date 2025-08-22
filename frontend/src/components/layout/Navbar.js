import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🌾</span>
          <span className="logo-text">AgriConnect</span>
        </Link>

        {/* Menu hamburger pour mobile */}
        <div className="menu-toggle" onClick={toggleMenu}>
          <span className={`hamburger ${isMenuOpen ? 'active' : ''}`}></span>
        </div>

        {/* Menu principal */}
        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            Accueil
          </Link>
          <Link to="/marketplace" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            Marketplace
          </Link>
          
          {user && (
            <>
              <Link to="/e-learning" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                E-Learning
              </Link>
              {user.role === 'producteur' && (
                <Link to="/ai-consultation" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                  IA Conseil
                </Link>
              )}
            </>
          )}
        </div>

        {/* Menu utilisateur */}
        <div className={`navbar-user ${isMenuOpen ? 'active' : ''}`}>
          {user ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-name">
                  {user.prenom} {user.nom}
                </span>
                <span className="user-role">
                  {user.role === 'producteur' ? '🌱 Producteur' : '🏪 Commerçant'}
                </span>
              </div>
              <div className="user-actions">
                <Link to="/dashboard" className="btn btn-secondary" onClick={() => setIsMenuOpen(false)}>
                  Tableau de bord
                </Link>
                <Link to="/profile" className="btn btn-outline" onClick={() => setIsMenuOpen(false)}>
                  Profil
                </Link>
                <button onClick={handleLogout} className="btn btn-danger">
                  Déconnexion
                </button>
              </div>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline" onClick={() => setIsMenuOpen(false)}>
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setIsMenuOpen(false)}>
                Inscription
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;