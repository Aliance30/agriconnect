import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  SparklesIcon,
  ShoppingBagIcon,
  AcademicCapIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: SparklesIcon,
      title: 'IA Conseiller Agricole',
      description: 'Recommandations personnalisées basées sur votre sol, climat et objectifs',
      color: 'text-primary-600'
    },
    {
      icon: ShoppingBagIcon,
      title: 'Marketplace Transparente',
      description: 'Achetez et vendez directement avec des prix transparents',
      color: 'text-secondary-600'
    },
    {
      icon: AcademicCapIcon,
      title: 'Formation Continue',
      description: 'Apprenez les dernières techniques agricoles avec nos experts',
      color: 'text-purple-600'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Paiements Sécurisés',
      description: 'Transactions protégées et traçables pour votre tranquillité',
      color: 'text-green-600'
    },
    {
      icon: UserGroupIcon,
      title: 'Communauté Active',
      description: 'Connectez-vous avec d\'autres agriculteurs et commerçants',
      color: 'text-blue-600'
    },
    {
      icon: ChartBarIcon,
      title: 'Analyses Avancées',
      description: 'Suivez vos performances et optimisez vos rendements',
      color: 'text-orange-600'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
              Révolutionnez votre
              <span className="text-gradient block">Agriculture</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              AgriConnect connecte les producteurs aux commerçants avec l'intelligence artificielle, 
              la formation et des outils modernes pour optimiser vos cultures et vos revenus.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {!isAuthenticated() ? (
                <>
                  <Link to="/register" className="btn-primary text-lg px-8 py-3">
                    Commencer Gratuitement
                  </Link>
                  <Link to="/products" className="btn-outline text-lg px-8 py-3">
                    Explorer les Produits
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="btn-primary text-lg px-8 py-3">
                    Tableau de Bord
                  </Link>
                  <Link to="/ai-advisor" className="btn-outline text-lg px-8 py-3">
                    IA Conseiller
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Pourquoi choisir AgriConnect ?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Une plateforme complète qui combine technologie moderne et expertise agricole 
              pour vous accompagner dans votre réussite.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card-hover text-center">
                <div className="flex justify-center mb-4">
                  <feature.icon className={`h-12 w-12 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 mb-2">500+</div>
              <div className="text-gray-600">Producteurs Actifs</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-bold text-secondary-600 mb-2">1000+</div>
              <div className="text-gray-600">Produits Disponibles</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-bold text-purple-600 mb-2">50+</div>
              <div className="text-gray-600">Cours de Formation</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-bold text-green-600 mb-2">95%</div>
              <div className="text-gray-600">Satisfaction Client</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Prêt à transformer votre agriculture ?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Rejoignez des milliers d'agriculteurs qui ont déjà fait confiance à AgriConnect 
            pour développer leur activité.
          </p>
          
          {!isAuthenticated() && (
            <Link 
              to="/register" 
              className="inline-block bg-white text-primary-600 hover:bg-gray-100 font-semibold px-8 py-3 rounded-lg transition-colors duration-200"
            >
              S'inscrire Maintenant
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;