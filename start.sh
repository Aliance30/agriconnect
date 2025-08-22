#!/bin/bash

echo "🚀 Démarrage d'AgriConnect..."
echo "============================="

# Vérifier si les dossiers existent
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ Dossiers backend ou frontend manquants. Exécutez d'abord ./install.sh"
    exit 1
fi

# Vérifier si les dépendances sont installées
if [ ! -d "backend/node_modules" ]; then
    echo "❌ Dépendances backend manquantes. Exécutez d'abord ./install.sh"
    exit 1
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "❌ Dépendances frontend manquantes. Exécutez d'abord ./install.sh"
    exit 1
fi

# Vérifier si le fichier .env existe
if [ ! -f "backend/.env" ]; then
    echo "❌ Fichier backend/.env manquant. Exécutez d'abord ./install.sh"
    exit 1
fi

echo "✅ Vérifications terminées"

# Démarrer le backend en arrière-plan
echo "🔧 Démarrage du backend..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Attendre un peu que le backend démarre
sleep 3

# Démarrer le frontend
echo "🎨 Démarrage du frontend..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ AgriConnect est en cours de démarrage..."
echo ""
echo "📱 L'application sera accessible sur :"
echo "   - Frontend : http://localhost:3000"
echo "   - Backend : http://localhost:5000"
echo ""
echo "🛑 Pour arrêter les serveurs, appuyez sur Ctrl+C"

# Fonction pour nettoyer les processus
cleanup() {
    echo ""
    echo "🛑 Arrêt des serveurs..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Capturer Ctrl+C
trap cleanup SIGINT

# Attendre que les processus se terminent
wait