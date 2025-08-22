const mongoose = require('mongoose');

const conseilIASchema = new mongoose.Schema({
  utilisateur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Données d'entrée pour l'IA
  donneesEntree: {
    // Données climatiques
    climat: {
      temperature: {
        moyenne: Number, // en °C
        min: Number,
        max: Number
      },
      precipitation: {
        annuelle: Number, // en mm
        saisonniere: {
          printemps: Number,
          ete: Number,
          automne: Number,
          hiver: Number
        }
      },
      humidite: {
        relative: Number // en %
      },
      ensoleillement: {
        heures: Number // heures par jour
      }
    },
    // Données pédologiques
    sol: {
      type: {
        type: String,
        enum: ['argileux', 'limoneux', 'sableux', 'calcaire', 'humifere']
      },
      ph: {
        type: Number,
        min: 0,
        max: 14
      },
      matiereOrganique: Number, // en %
      capaciteEchangeCationique: Number, // en meq/100g
      profondeur: Number, // en cm
      drainage: {
        type: String,
        enum: ['excellent', 'bon', 'moyen', 'mauvais']
      }
    },
    // Données géographiques
    localisation: {
      latitude: Number,
      longitude: Number,
      altitude: Number, // en mètres
      pente: Number // en %
    },
    // Données de l'exploitation
    exploitation: {
      superficie: Number, // en hectares
      irrigation: {
        type: Boolean,
        default: false
      },
      equipements: [String],
      mainOeuvre: Number // nombre de personnes
    }
  },
  // Recommandations de l'IA
  recommandations: {
    cultures: [{
      nom: {
        type: String,
        required: true
      },
      score: {
        type: Number,
        required: true,
        min: 0,
        max: 100
      },
      raisonnement: String,
      periodePlantation: {
        debut: String, // mois
        fin: String
      },
      rendementEspere: {
        min: Number,
        max: Number,
        unite: String
      },
      risques: [String],
      avantages: [String]
    }],
    techniques: [{
      nom: String,
      description: String,
      impact: {
        type: String,
        enum: ['positif', 'neutre', 'negatif']
      },
      priorite: {
        type: String,
        enum: ['haute', 'moyenne', 'basse']
      }
    }],
    ameliorations: [{
      categorie: {
        type: String,
        enum: ['sol', 'irrigation', 'equipement', 'formation']
      },
      action: String,
      cout: {
        type: String,
        enum: ['faible', 'moyen', 'eleve']
      },
      benefice: String,
      delai: String
    }]
  },
  // Analyse de marché
  analyseMarche: {
    produitsDemandes: [{
      produit: String,
      demande: {
        type: String,
        enum: ['forte', 'moyenne', 'faible']
      },
      prixMoyen: Number,
      tendance: {
        type: String,
        enum: ['hausse', 'stable', 'baisse']
      }
    }],
    opportunites: [{
      description: String,
      potentiel: {
        type: String,
        enum: ['eleve', 'moyen', 'faible']
      },
      delai: String
    }]
  },
  // Plan d'action
  planAction: {
    courtTerme: [{
      action: String,
      delai: String, // en semaines/mois
      priorite: {
        type: String,
        enum: ['critique', 'importante', 'normale']
      },
      ressources: [String]
    }],
    moyenTerme: [{
      action: String,
      delai: String, // en mois/années
      objectif: String,
      indicateurs: [String]
    }]
  },
  // Métadonnées
  statut: {
    type: String,
    enum: ['en_cours', 'complete', 'archive'],
    default: 'en_cours'
  },
  versionIA: String,
  confiance: {
    type: Number,
    min: 0,
    max: 100
  },
  feedback: {
    note: {
      type: Number,
      min: 1,
      max: 5
    },
    commentaire: String,
    date: Date
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateMiseAJour: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
conseilIASchema.index({ utilisateur: 1 });
conseilIASchema.index({ statut: 1 });
conseilIASchema.index({ dateCreation: -1 });
conseilIASchema.index({ 'donneesEntree.localisation': '2dsphere' });

// Méthode pour calculer la confiance globale
conseilIASchema.methods.calculerConfiance = function() {
  // Logique pour calculer la confiance basée sur la qualité des données
  let confiance = 0;
  let facteurs = 0;
  
  // Vérifier la complétude des données climatiques
  if (this.donneesEntree.climat.temperature.moyenne) {
    confiance += 20;
    facteurs++;
  }
  if (this.donneesEntree.climat.precipitation.annuelle) {
    confiance += 20;
    facteurs++;
  }
  
  // Vérifier la complétude des données pédologiques
  if (this.donneesEntree.sol.type && this.donneesEntree.sol.ph) {
    confiance += 30;
    facteurs++;
  }
  
  // Vérifier la localisation
  if (this.donneesEntree.localisation.latitude && this.donneesEntree.localisation.longitude) {
    confiance += 30;
    facteurs++;
  }
  
  return facteurs > 0 ? Math.round(confiance / facteurs) : 0;
};

// Middleware pour calculer la confiance avant sauvegarde
conseilIASchema.pre('save', function(next) {
  this.confiance = this.calculerConfiance();
  this.dateMiseAJour = new Date();
  next();
});

module.exports = mongoose.model('ConseilIA', conseilIASchema);