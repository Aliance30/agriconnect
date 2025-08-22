require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import des routes
const authRoutes = require('./routes/auth');
const produitRoutes = require('./routes/produits');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connexion à MongoDB Atlas
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connecté'))
.catch((err) => console.error('❌ Erreur MongoDB :', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/produits', produitRoutes);

// Route test
app.get('/', (req, res) => {
  res.json({
    message: 'AgriConnect API - Backend fonctionne !',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      produits: '/api/produits'
    }
  });
});

// Middleware de gestion d'erreurs
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  res.status(500).json({
    success: false,
    message: 'Erreur interne du serveur',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue'
  });
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route non trouvée'
  });
});

// Démarrer le serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 AgriConnect Backend running on http://localhost:${PORT}`);
  console.log(`📚 Documentation: http://localhost:${PORT}/api`);
});

