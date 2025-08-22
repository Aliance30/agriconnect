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
    certifications: [String], // bio, label rouge, etc.
    cultures: [{
      nom: String,
      superficie: Number,
      rendement: Number
    }]
  },
  // Informations spécifiques aux commerçants
  commercant: {
    typeCommerce: {
      type: String,
      enum: ['grossiste', 'detail', 'restauration', 'transformation']
    },
    specialites: [String],
    capaciteAchat: Number // en tonnes par mois
  },
  // Système de notation et avis
  note: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  nombreAvis: {
    type: Number,
    default: 0
  },
  // Statut du compte
  statut: {
    type: String,
    enum: ['actif', 'inactif', 'suspendu'],
    default: 'actif'
  },
  // Informations de paiement
  informationsPaiement: {
    iban: String,
    bic: String,
    titulaire: String
  },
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

// Index pour les recherches
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'producteur.localisation': '2dsphere' });

module.exports = mongoose.model('User', userSchema);