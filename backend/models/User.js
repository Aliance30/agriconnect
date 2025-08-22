const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['producteur', 'commercant', 'admin'],
    required: true
  },
  nom: {
    type: String,
    required: true,
    trim: true
  },
  prenom: {
    type: String,
    required: true,
    trim: true
  },
  telephone: {
    type: String,
    trim: true
  },
  adresse: {
    rue: String,
    ville: String,
    codePostal: String,
    pays: String
  },
  // Informations spécifiques aux producteurs
  producteur: {
    typeFerme: {
      type: String,
      enum: ['cereales', 'legumes', 'fruits', 'elevage', 'mixte']
    },
    superficie: Number, // en hectares
    localisation: {
      latitude: Number,
      longitude: Number
    },
    certifications: [String]
  },
  // Informations spécifiques aux commerçants
  commercant: {
    typeCommerce: {
      type: String,
      enum: ['grossiste', 'detail', 'restaurant', 'transformation']
    },
    specialites: [String]
  },
  // Système de notation et réputation
  reputation: {
    note: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    nombreAvis: {
      type: Number,
      default: 0
    }
  },
  // Progression e-learning
  progressionElearning: {
    coursCompletes: [{
      coursId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cours'
      },
      dateCompletion: Date,
      score: Number
    }],
    niveau: {
      type: String,
      enum: ['debutant', 'intermediaire', 'avance'],
      default: 'debutant'
    }
  },
  // Statut du compte
  statut: {
    type: String,
    enum: ['actif', 'inactif', 'suspendu'],
    default: 'actif'
  },
  // Métadonnées
  dateCreation: {
    type: Date,
    default: Date.now
  },
  derniereConnexion: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'producteur.localisation': '2dsphere' });

module.exports = mongoose.model('User', userSchema);