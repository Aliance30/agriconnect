#!/bin/bash

echo "🌾 Installation d'AgriConnect..."
echo "================================"

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez l'installer depuis https://nodejs.org/"
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé. Veuillez l'installer."
    exit 1
fi

echo "✅ Node.js et npm sont installés"

# Installation du backend
echo ""
echo "📦 Installation du backend..."
cd backend

# Installer les dépendances
npm install

# Créer le fichier .env s'il n'existe pas
if [ ! -f .env ]; then
    echo "🔧 Création du fichier .env..."
    cp .env.example .env
    echo "⚠️  Veuillez configurer les variables d'environnement dans backend/.env"
fi

cd ..

# Installation du frontend
echo ""
echo "📦 Installation du frontend..."
cd frontend

# Installer les dépendances
npm install

cd ..

echo ""
echo "✅ Installation terminée !"
echo ""
echo "🚀 Pour démarrer le projet :"
echo "1. Configurez les variables d'environnement dans backend/.env"
echo "2. Démarrez MongoDB"
echo "3. Dans un terminal : cd backend && npm run dev"
echo "4. Dans un autre terminal : cd frontend && npm start"
echo ""
echo "📱 L'application sera accessible sur :"
echo "   - Frontend : http://localhost:3000"
echo "   - Backend : http://localhost:5000"
echo ""
echo "🌾 AgriConnect est prêt !"