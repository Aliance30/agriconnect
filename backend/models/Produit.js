const mongoose = require('mongoose');

const produitSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true
  },
  categorie: {
    type: String,
    enum: ['cereales', 'legumes', 'fruits', 'viandes', 'produits_laitiers', 'autres'],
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
  description: {
    type: String,
    trim: true
  },
  caracteristiques: {
    variete: String,
    qualite: {
      type: String,
      enum: ['premium', 'standard', 'economique']
    },
    certification: [String], // bio, label rouge, etc.
    origine: String,
    saison: {
      type: String,
      enum: ['printemps', 'ete', 'automne', 'hiver', 'toute_annee']
    }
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
      enum: ['kg', 'tonnes', 'pieces', 'litres'],
      required: true
    },
    dateRecolte: Date,
    dateExpiration: Date,
    conditionsConservation: String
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
    prixMinimal: Number,
    prixMaximal: Number,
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
  // Statut du produit
  statut: {
    type: String,
    enum: ['disponible', 'reserve', 'epuise', 'archivé'],
    default: 'disponible'
  },
  // Métadonnées
  tags: [String],
  motsCles: [String],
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
produitSchema.index({ nom: 'text', description: 'text', tags: 'text' });
produitSchema.index({ categorie: 1 });
produitSchema.index({ producteur: 1 });
produitSchema.index({ statut: 1 });
produitSchema.index({ 'prix.prixUnitaire': 1 });

module.exports = mongoose.model('Produit', produitSchema);