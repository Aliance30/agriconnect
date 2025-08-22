const mongoose = require('mongoose');

const commandeSchema = new mongoose.Schema({
  numero: {
    type: String,
    required: true,
    unique: true
  },
  acheteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vendeur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  produits: [{
    produit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Produit',
      required: true
    },
    quantite: {
      type: Number,
      required: true,
      min: 0
    },
    prixUnitaire: {
      type: Number,
      required: true,
      min: 0
    },
    prixTotal: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  // Informations de livraison
  livraison: {
    adresse: {
      rue: String,
      ville: String,
      codePostal: String,
      pays: String
    },
    dateLivraisonSouhaitee: Date,
    dateLivraisonEffective: Date,
    instructions: String,
    fraisLivraison: {
      type: Number,
      default: 0
    }
  },
  // Calculs financiers
  montant: {
    sousTotal: {
      type: Number,
      required: true,
      min: 0
    },
    fraisLivraison: {
      type: Number,
      default: 0
    },
    tva: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    devise: {
      type: String,
      default: 'EUR'
    }
  },
  // Statut de la commande
  statut: {
    type: String,
    enum: ['en_attente', 'confirmee', 'en_preparation', 'expediee', 'livree', 'annulee', 'remboursee'],
    default: 'en_attente'
  },
  // Paiement
  paiement: {
    methode: {
      type: String,
      enum: ['virement', 'carte', 'especes', 'cheque'],
      required: true
    },
    statut: {
      type: String,
      enum: ['en_attente', 'paye', 'echec', 'rembourse'],
      default: 'en_attente'
    },
    datePaiement: Date,
    referencePaiement: String
  },
  // Communication
  messages: [{
    expediteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  // Évaluation
  evaluation: {
    note: {
      type: Number,
      min: 1,
      max: 5
    },
    commentaire: String,
    dateEvaluation: Date
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateModification: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour les recherches
commandeSchema.index({ numero: 1 });
commandeSchema.index({ acheteur: 1 });
commandeSchema.index({ vendeur: 1 });
commandeSchema.index({ statut: 1 });
commandeSchema.index({ dateCreation: -1 });

// Génération automatique du numéro de commande
commandeSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await this.constructor.countDocuments();
    this.numero = `CMD-${Date.now()}-${count + 1}`;
  }
  next();
});

module.exports = mongoose.model('Commande', commandeSchema);