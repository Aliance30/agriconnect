import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Connectez les <span className="highlight">Producteurs</span> et les <span className="highlight">Commerçants</span>
          </h1>
          <p className="hero-subtitle">
            AgriConnect révolutionne le commerce agricole avec une plateforme transparente, 
            sécurisée et intelligente pour faciliter les échanges entre producteurs et commerçants.
          </p>
          <div className="hero-actions">
            {!user ? (
              <>
                <Link to="/register" className="btn btn-primary btn-large">
                  Commencer maintenant
                </Link>
                <Link to="/marketplace" className="btn btn-outline btn-large">
                  Explorer le marketplace
                </Link>
              </>
            ) : (
              <Link to="/dashboard" className="btn btn-primary btn-large">
                Accéder à mon tableau de bord
              </Link>
            )}
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-illustration">
            🌾🌱🏪
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Pourquoi choisir AgriConnect ?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3>IA Conseillère</h3>
              <p>
                Recevez des recommandations personnalisées sur les cultures à adopter 
                selon votre climat et votre sol grâce à notre intelligence artificielle.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>E-Learning</h3>
              <p>
                Formez-vous aux nouvelles méthodes agricoles avec nos cours en ligne 
                adaptés à tous les niveaux d'expertise.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Paiements Sécurisés</h3>
              <p>
                Effectuez des transactions en toute sécurité avec notre système 
                de paiement intégré et transparent.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Transparence des Prix</h3>
              <p>
                Accédez à des informations claires sur les prix du marché 
                pour optimiser vos décisions commerciales.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Producteurs</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">200+</div>
              <div className="stat-label">Commerçants</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">1000+</div>
              <div className="stat-label">Produits</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Cours E-Learning</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Prêt à rejoindre la révolution agricole ?</h2>
            <p>
              Rejoignez des milliers de producteurs et commerçants qui ont déjà 
              transformé leur façon de faire du business.
            </p>
            {!user ? (
              <div className="cta-actions">
                <Link to="/register" className="btn btn-primary btn-large">
                  Inscription gratuite
                </Link>
                <Link to="/login" className="btn btn-outline btn-large">
                  Se connecter
                </Link>
              </div>
            ) : (
              <div className="cta-actions">
                <Link to="/marketplace" className="btn btn-primary btn-large">
                  Explorer le marketplace
                </Link>
                <Link to="/e-learning" className="btn btn-outline btn-large">
                  Commencer à apprendre
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;