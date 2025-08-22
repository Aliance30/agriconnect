const mongoose = require('mongoose');

const coursSchema = new mongoose.Schema({
  titre: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  categorie: {
    type: String,
    enum: [
      'techniques_culture',
      'gestion_exploitation',
      'marketing_commercialisation',
      'technologies_agricoles',
      'developpement_durable',
      'finance_gestion',
      'reglementation'
    ],
    required: true
  },
  niveau: {
    type: String,
    enum: ['debutant', 'intermediaire', 'avance'],
    required: true
  },
  // Contenu du cours
  modules: [{
    titre: {
      type: String,
      required: true
    },
    description: String,
    ordre: {
      type: Number,
      required: true
    },
    lecons: [{
      titre: {
        type: String,
        required: true
      },
      contenu: {
        type: String,
        required: true
      },
      type: {
        type: String,
        enum: ['texte', 'video', 'audio', 'interactif'],
        default: 'texte'
      },
      media: {
        url: String,
        type: String,
        duree: Number // en secondes
      },
      ordre: {
        type: Number,
        required: true
      },
      dureeEstimee: Number, // en minutes
      points: {
        type: Number,
        default: 10
      }
    }],
    quiz: {
      questions: [{
        question: {
          type: String,
          required: true
        },
        type: {
          type: String,
          enum: ['choix_multiple', 'vrai_faux', 'texte_libre'],
          default: 'choix_multiple'
        },
        options: [String],
        reponseCorrecte: [String],
        points: {
          type: Number,
          default: 5
        },
        explication: String
      }],
      scoreMinimum: {
        type: Number,
        default: 70
      }
    }
  }],
  // Métadonnées
  image: {
    url: String,
    alt: String
  },
  tags: [String],
  motsCles: [String],
  // Statistiques
  statistiques: {
    nombreInscrits: {
      type: Number,
      default: 0
    },
    nombreCompletes: {
      type: Number,
      default: 0
    },
    noteMoyenne: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    dureeMoyenne: Number // en minutes
  },
  // Configuration
  configuration: {
    gratuit: {
      type: Boolean,
      default: true
    },
    prix: {
      type: Number,
      default: 0
    },
    certificat: {
      type: Boolean,
      default: true
    },
    accesIllimite: {
      type: Boolean,
      default: true
    },
    dureeAcces: Number // en jours
  },
  // Auteur et validation
  auteur: {
    nom: String,
    bio: String,
    expertise: [String]
  },
  statut: {
    type: String,
    enum: ['brouillon', 'en_revision', 'publie', 'archive'],
    default: 'brouillon'
  },
  datePublication: Date,
  dateModification: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
coursSchema.index({ titre: 'text', description: 'text' });
coursSchema.index({ categorie: 1 });
coursSchema.index({ niveau: 1 });
coursSchema.index({ statut: 1 });
coursSchema.index({ 'configuration.gratuit': 1 });

// Méthode pour calculer la durée totale du cours
coursSchema.methods.calculerDureeTotale = function() {
  return this.modules.reduce((total, module) => {
    return total + module.lecons.reduce((moduleTotal, lecon) => {
      return moduleTotal + (lecon.dureeEstimee || 0);
    }, 0);
  }, 0);
};

// Méthode pour obtenir le nombre total de leçons
coursSchema.methods.getNombreLecons = function() {
  return this.modules.reduce((total, module) => {
    return total + module.lecons.length;
  }, 0);
};

// Méthode pour vérifier si un utilisateur peut accéder au cours
coursSchema.methods.peutAcceder = function(utilisateur) {
  if (this.configuration.gratuit) return true;
  
  // Vérifier si l'utilisateur a acheté le cours
  // Cette logique sera implémentée dans le contrôleur
  return false;
};

module.exports = mongoose.model('Cours', coursSchema);