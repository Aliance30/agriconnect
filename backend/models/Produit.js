const mongoose = require('mongoose');

const produitSchema = new mongoose.Schema({
  nom: {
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
    enum: ['cereales', 'legumes', 'fruits', 'viande', 'lait', 'oeufs', 'miel', 'autres'],
    required: true
  },
  sousCategorie: {
    type: String,
    trim: true
  },
  producteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Informations de production
  production: {
    quantiteDisponible: {
      type: Number,
      required: true,
      min: 0
    },
    unite: {
      type: String,
      enum: ['kg', 'tonnes', 'pieces', 'litres', 'dozenes'],
      required: true
    },
    dateRecolte: Date,
    dateExpiration: Date,
    saison: {
      type: String,
      enum: ['printemps', 'ete', 'automne', 'hiver', 'toute-annee']
    }
  },
  // Qualité et certifications
  qualite: {
    bio: {
      type: Boolean,
      default: false
    },
    labelRouge: {
      type: Boolean,
      default: false
    },
    aoc: {
      type: Boolean,
      default: false
    },
    autresCertifications: [String]
  },
  // Prix et commercialisation
  prix: {
    prixUnitaire: {
      type: Number,
      required: true,
      min: 0
    },
    devise: {
      type: String,
      default: 'EUR'
    },
    prixKg: Number, // Prix par kg pour comparaison
    remiseQuantite: [{
      quantiteMin: Number,
      pourcentageRemise: Number
    }]
  },
  // Images et médias
  images: [{
    url: String,
    alt: String,
    principale: {
      type: Boolean,
      default: false
    }
  }],
  // Localisation et logistique
  localisation: {
    latitude: Number,
    longitude: Number,
    adresse: String
  },
  livraison: {
    disponible: {
      type: Boolean,
      default: true
    },
    rayonLivraison: Number, // en km
    fraisLivraison: Number,
    delaiLivraison: {
      min: Number, // en jours
      max: Number
    }
  },
  // Évaluations et commentaires
  evaluations: [{
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    note: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    commentaire: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  // Statistiques
  statistiques: {
    nombreVues: {
      type: Number,
      default: 0
    },
    nombreCommandes: {
      type: Number,
      default: 0
    },
    noteMoyenne: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    }
  },
  // Statut du produit
  statut: {
    type: String,
    enum: ['disponible', 'en_rupture', 'en_attente', 'supprime'],
    default: 'disponible'
  },
  // Métadonnées
  tags: [String],
  motsCles: [String]
}, {
  timestamps: true
});

// Index pour optimiser les recherches
produitSchema.index({ nom: 'text', description: 'text' });
produitSchema.index({ categorie: 1 });
produitSchema.index({ producteur: 1 });
produitSchema.index({ 'localisation': '2dsphere' });
produitSchema.index({ 'prix.prixUnitaire': 1 });
produitSchema.index({ statut: 1 });

// Méthode pour calculer la note moyenne
produitSchema.methods.calculerNoteMoyenne = function() {
  if (this.evaluations.length === 0) return 0;
  const somme = this.evaluations.reduce((acc, eval) => acc + eval.note, 0);
  return Math.round((somme / this.evaluations.length) * 10) / 10;
};

// Middleware pour mettre à jour la note moyenne
produitSchema.pre('save', function(next) {
  this.statistiques.noteMoyenne = this.calculerNoteMoyenne();
  next();
});

module.exports = mongoose.model('Produit', produitSchema);