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
  // Produits commandés
  produits: [{
    produit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Produit',
      required: true
    },
    quantite: {
      type: Number,
      required: true,
      min: 1
    },
    prixUnitaire: {
      type: Number,
      required: true
    },
    prixTotal: {
      type: Number,
      required: true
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
    coordonnees: {
      latitude: Number,
      longitude: Number
    },
    instructions: String,
    dateLivraisonSouhaitee: Date,
    fraisLivraison: {
      type: Number,
      default: 0
    }
  },
  // Calculs financiers
  montants: {
    sousTotal: {
      type: Number,
      required: true
    },
    fraisLivraison: {
      type: Number,
      default: 0
    },
    taxes: {
      type: Number,
      default: 0
    },
    remise: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    }
  },
  // Paiement
  paiement: {
    methode: {
      type: String,
      enum: ['carte', 'virement', 'especes', 'mobile_money'],
      required: true
    },
    statut: {
      type: String,
      enum: ['en_attente', 'paye', 'echec', 'rembourse'],
      default: 'en_attente'
    },
    transactionId: String,
    datePaiement: Date,
    montantPaye: Number
  },
  // Statut de la commande
  statut: {
    type: String,
    enum: [
      'en_attente',
      'confirmee',
      'en_preparation',
      'en_livraison',
      'livree',
      'annulee',
      'retournee'
    ],
    default: 'en_attente'
  },
  // Suivi de la commande
  suivi: [{
    statut: String,
    description: String,
    date: {
      type: Date,
      default: Date.now
    },
    localisation: {
      latitude: Number,
      longitude: Number
    }
  }],
  // Évaluations
  evaluation: {
    note: {
      type: Number,
      min: 1,
      max: 5
    },
    commentaire: String,
    date: Date
  },
  // Métadonnées
  notes: String,
  dateCommande: {
    type: Date,
    default: Date.now
  },
  dateLivraison: Date,
  dateAnnulation: Date
}, {
  timestamps: true
});

// Index pour optimiser les recherches
commandeSchema.index({ numero: 1 });
commandeSchema.index({ acheteur: 1 });
commandeSchema.index({ vendeur: 1 });
commandeSchema.index({ statut: 1 });
commandeSchema.index({ dateCommande: -1 });
commandeSchema.index({ 'paiement.statut': 1 });

// Méthode pour générer un numéro de commande unique
commandeSchema.statics.genererNumero = async function() {
  const date = new Date();
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  
  // Compter les commandes du jour
  const debutJour = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const finJour = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  
  const nombreCommandes = await this.countDocuments({
    dateCommande: {
      $gte: debutJour,
      $lt: finJour
    }
  });
  
  const sequence = String(nombreCommandes + 1).padStart(4, '0');
  return `CMD-${annee}${mois}${jour}-${sequence}`;
};

// Méthode pour calculer les totaux
commandeSchema.methods.calculerTotaux = function() {
  const sousTotal = this.produits.reduce((acc, produit) => acc + produit.prixTotal, 0);
  const total = sousTotal + this.montants.fraisLivraison + this.montants.taxes - this.montants.remise;
  
  this.montants.sousTotal = sousTotal;
  this.montants.total = total;
  
  return this;
};

// Middleware pour calculer les totaux avant sauvegarde
commandeSchema.pre('save', function(next) {
  if (this.isModified('produits') || this.isModified('montants')) {
    this.calculerTotaux();
  }
  next();
});

module.exports = mongoose.model('Commande', commandeSchema);