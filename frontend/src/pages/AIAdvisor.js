import React from 'react';
import { SparklesIcon } from '@heroicons/react/24/outline';

const AIAdvisor = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <SparklesIcon className="h-16 w-16 text-primary-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">IA Conseiller Agricole</h1>
          <p className="text-gray-600">Recommandations personnalisées pour vos cultures</p>
        </div>
        <div className="card text-center">
          <p className="text-gray-600">Système IA de recommandations en cours de développement</p>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;