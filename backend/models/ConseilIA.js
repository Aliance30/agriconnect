const mongoose = require('mongoose');

const conseilIASchema = new mongoose.Schema({
  producteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Données d'entrée pour l'IA
  donneesEntree: {
    localisation: {
      latitude: Number,
      longitude: Number,
      altitude: Number
    },
    climat: {
      temperatureMoyenne: Number,
      precipitation: Number,
      humidite: Number,
      ensoleillement: Number,
      saison: {
        type: String,
        enum: ['printemps', 'ete', 'automne', 'hiver']
      }
    },
    sol: {
      type: {
        type: String,
        enum: ['argileux', 'sableux', 'limoneux', 'calcaire', 'humifere']
      },
      ph: Number,
      azote: Number,
      phosphore: Number,
      potassium: Number,
      matiereOrganique: Number
    },
    superficie: Number,
    irrigation: {
      type: String,
      enum: ['aucune', 'goutte_a_goutte', 'aspersion', 'gravitaire']
    }
  },
  // Recommandations de l'IA
  recommandations: {
    cultures: [{
      nom: String,
      score: Number, // 0-100
      raison: String,
      periodePlantation: {
        debut: String,
        fin: String
      },
      rendementAttendu: {
        min: Number,
        max: Number,
        unite: String
      },
      prixMarche: {
        min: Number,
        max: Number,
        devise: String
      }
    }],
    techniques: [{
      nom: String,
      description: String,
      impact: {
        type: String,
        enum: ['positif', 'neutre', 'negatif']
      },
      difficulte: {
        type: String,
        enum: ['facile', 'moyenne', 'difficile']
      }
    }],
    ameliorations: [{
      type: String,
      description: String,
      cout: Number,
      benefice: String,
      priorite: {
        type: String,
        enum: ['haute', 'moyenne', 'basse']
      }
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
    conseilsCommercialisation: [String]
  },
  // Météo et prévisions
  meteo: {
    previsions: [{
      date: Date,
      temperature: {
        min: Number,
        max: Number
      },
      precipitation: Number,
      humidite: Number,
      vent: Number
    }],
    alertes: [{
      type: {
        type: String,
        enum: ['gel', 'secheresse', 'inondation', 'tempete']
      },
      description: String,
      date: Date,
      niveau: {
        type: String,
        enum: ['vert', 'orange', 'rouge']
      }
    }]
  },
  // Statut et suivi
  statut: {
    type: String,
    enum: ['en_cours', 'termine', 'applique', 'ignore'],
    default: 'en_cours'
  },
  feedback: {
    note: {
      type: Number,
      min: 1,
      max: 5
    },
    commentaire: String,
    applique: {
      type: Boolean,
      default: false
    },
    resultats: String
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateApplication: Date,
  dateEvaluation: Date
}, {
  timestamps: true
});

// Index pour les recherches
conseilIASchema.index({ producteur: 1 });
conseilIASchema.index({ 'donneesEntree.localisation': '2dsphere' });
conseilIASchema.index({ statut: 1 });
conseilIASchema.index({ dateCreation: -1 });

module.exports = mongoose.model('ConseilIA', conseilIASchema);