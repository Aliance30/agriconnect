const mongoose = require('mongoose');

const coursSchema = new mongoose.Schema({
  titre: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  categorie: {
    type: String,
    enum: ['techniques_culture', 'gestion_exploitation', 'commercialisation', 'technologies', 'durabilite', 'reglementation'],
    required: true
  },
  niveau: {
    type: String,
    enum: ['debutant', 'intermediaire', 'avance'],
    required: true
  },
  duree: {
    type: Number, // en minutes
    required: true
  },
  // Contenu du cours
  contenu: {
    video: {
      url: String,
      duree: Number,
      qualite: String
    },
    documents: [{
      titre: String,
      url: String,
      type: String // pdf, doc, ppt, etc.
    }],
    ressources: [{
      titre: String,
      url: String,
      description: String
    }]
  },
  // Structure du cours
  modules: [{
    titre: String,
    description: String,
    duree: Number,
    contenu: String,
    quiz: [{
      question: String,
      reponses: [String],
      reponseCorrecte: Number,
      explication: String
    }]
  }],
  // Métadonnées
  tags: [String],
  motsCles: [String],
  image: {
    url: String,
    alt: String
  },
  // Statistiques
  statistiques: {
    nombreInscriptions: {
      type: Number,
      default: 0
    },
    nombreCompletions: {
      type: Number,
      default: 0
    },
    noteMoyenne: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    nombreEvaluations: {
      type: Number,
      default: 0
    }
  },
  // Auteur et validation
  auteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statut: {
    type: String,
    enum: ['brouillon', 'en_revision', 'publie', 'archivé'],
    default: 'brouillon'
  },
  // Prix et accessibilité
  prix: {
    type: Number,
    default: 0, // 0 = gratuit
    min: 0
  },
  gratuit: {
    type: Boolean,
    default: true
  },
  // Certificat
  certificat: {
    disponible: {
      type: Boolean,
      default: false
    },
    nom: String,
    description: String
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  datePublication: Date,
  dateModification: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour les recherches
coursSchema.index({ titre: 'text', description: 'text', tags: 'text' });
coursSchema.index({ categorie: 1 });
coursSchema.index({ niveau: 1 });
coursSchema.index({ statut: 1 });
coursSchema.index({ gratuit: 1 });

module.exports = mongoose.model('Cours', coursSchema);