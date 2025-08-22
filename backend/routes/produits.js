const express = require('express');
const Produit = require('../models/Produit');
const User = require('../models/User');
const router = express.Router();

// Middleware d'authentification
const auth = require('../middleware/auth');

// Obtenir tous les produits avec filtres
router.get('/', async (req, res) => {
  try {
    const {
      categorie,
      sousCategorie,
      prixMin,
      prixMax,
      localisation,
      rayon,
      statut,
      certification,
      search,
      page = 1,
      limit = 20
    } = req.query;

    // Construire les filtres
    const filtres = {};

    if (categorie) filtres.categorie = categorie;
    if (sousCategorie) filtres.sousCategorie = sousCategorie;
    if (statut) filtres.statut = statut;
    if (certification) filtres['caracteristiques.certification'] = { $in: [certification] };

    // Filtre par prix
    if (prixMin || prixMax) {
      filtres['prix.prixUnitaire'] = {};
      if (prixMin) filtres['prix.prixUnitaire'].$gte = parseFloat(prixMin);
      if (prixMax) filtres['prix.prixUnitaire'].$lte = parseFloat(prixMax);
    }

    // Recherche textuelle
    if (search) {
      filtres.$text = { $search: search };
    }

    // Filtre géographique
    if (localisation && rayon) {
      const [lat, lng] = localisation.split(',').map(Number);
      filtres['producteur.localisation'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat]
          },
          $maxDistance: parseFloat(rayon) * 1000 // Convertir en mètres
        }
      };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Exécuter la requête
    const produits = await Produit.find(filtres)
      .populate('producteur', 'nom prenom note nombreAvis adresse producteur.localisation')
      .sort({ dateCreation: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Compter le total
    const total = await Produit.countDocuments(filtres);

    res.json({
      produits,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir un produit par ID
router.get('/:id', async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id)
      .populate('producteur', 'nom prenom note nombreAvis telephone adresse producteur');

    if (!produit) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    res.json(produit);

  } catch (error) {
    console.error('Erreur lors de la récupération du produit:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Créer un nouveau produit (producteur uniquement)
router.post('/', auth, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est un producteur
    if (req.user.role !== 'producteur') {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const produit = new Produit({
      ...req.body,
      producteur: req.user.userId
    });

    await produit.save();

    res.status(201).json({
      message: 'Produit créé avec succès',
      produit
    });

  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Mettre à jour un produit
router.put('/:id', auth, async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id);

    if (!produit) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    // Vérifier que l'utilisateur est le propriétaire du produit
    if (produit.producteur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    Object.assign(produit, req.body);
    produit.dateModification = new Date();

    await produit.save();

    res.json({
      message: 'Produit mis à jour avec succès',
      produit
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du produit:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Supprimer un produit
router.delete('/:id', auth, async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id);

    if (!produit) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    // Vérifier que l'utilisateur est le propriétaire du produit
    if (produit.producteur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    await produit.remove();

    res.json({ message: 'Produit supprimé avec succès' });

  } catch (error) {
    console.error('Erreur lors de la suppression du produit:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir les produits d'un producteur
router.get('/producteur/:producteurId', async (req, res) => {
  try {
    const produits = await Produit.find({ 
      producteur: req.params.producteurId,
      statut: 'disponible'
    }).sort({ dateCreation: -1 });

    res.json(produits);

  } catch (error) {
    console.error('Erreur lors de la récupération des produits du producteur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Statistiques des produits
router.get('/stats/globales', async (req, res) => {
  try {
    const stats = await Produit.aggregate([
      {
        $group: {
          _id: null,
          totalProduits: { $sum: 1 },
          prixMoyen: { $avg: '$prix.prixUnitaire' },
          prixMin: { $min: '$prix.prixUnitaire' },
          prixMax: { $max: '$prix.prixUnitaire' }
        }
      }
    ]);

    const parCategorie = await Produit.aggregate([
      {
        $group: {
          _id: '$categorie',
          count: { $sum: 1 },
          prixMoyen: { $avg: '$prix.prixUnitaire' }
        }
      }
    ]);

    res.json({
      globales: stats[0] || {},
      parCategorie
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;