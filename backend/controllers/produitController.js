const Produit = require('../models/Produit');
const User = require('../models/User');

// Créer un nouveau produit
exports.createProduit = async (req, res) => {
  try {
    const produitData = {
      ...req.body,
      producteur: req.user.userId
    };

    const produit = new Produit(produitData);
    await produit.save();

    // Populate les informations du producteur
    await produit.populate('producteur', 'nom prenom reputation');

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: { produit }
    });

  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du produit',
      error: error.message
    });
  }
};

// Obtenir tous les produits avec filtres
exports.getProduits = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      categorie,
      sousCategorie,
      prixMin,
      prixMax,
      bio,
      localisation,
      rayon,
      search,
      tri = 'date'
    } = req.query;

    // Construire les filtres
    const filtres = { statut: 'disponible' };

    if (categorie) filtres.categorie = categorie;
    if (sousCategorie) filtres.sousCategorie = sousCategorie;
    if (bio === 'true') filtres['qualite.bio'] = true;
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
      filtres.localisation = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat]
          },
          $maxDistance: parseFloat(rayon) * 1000 // Convertir en mètres
        }
      };
    }

    // Options de tri
    let options = {};
    switch (tri) {
      case 'prix_asc':
        options.sort = { 'prix.prixUnitaire': 1 };
        break;
      case 'prix_desc':
        options.sort = { 'prix.prixUnitaire': -1 };
        break;
      case 'note':
        options.sort = { 'statistiques.noteMoyenne': -1 };
        break;
      case 'date':
      default:
        options.sort = { createdAt: -1 };
        break;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    options.limit = parseInt(limit);
    options.skip = skip;

    // Populate les informations du producteur
    options.populate = {
      path: 'producteur',
      select: 'nom prenom reputation telephone adresse'
    };

    const produits = await Produit.find(filtres, null, options);
    const total = await Produit.countDocuments(filtres);

    res.json({
      success: true,
      data: {
        produits,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits',
      error: error.message
    });
  }
};

// Obtenir un produit par ID
exports.getProduitById = async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id)
      .populate('producteur', 'nom prenom reputation telephone adresse')
      .populate('evaluations.utilisateur', 'nom prenom');

    if (!produit) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Incrémenter le nombre de vues
    produit.statistiques.nombreVues += 1;
    await produit.save();

    res.json({
      success: true,
      data: { produit }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du produit',
      error: error.message
    });
  }
};

// Mettre à jour un produit
exports.updateProduit = async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id);

    if (!produit) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Vérifier que l'utilisateur est le propriétaire du produit
    if (produit.producteur.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    const produitMisAJour = await Produit.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('producteur', 'nom prenom reputation');

    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      data: { produit: produitMisAJour }
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du produit',
      error: error.message
    });
  }
};

// Supprimer un produit
exports.deleteProduit = async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id);

    if (!produit) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Vérifier que l'utilisateur est le propriétaire du produit
    if (produit.producteur.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    // Marquer comme supprimé au lieu de supprimer physiquement
    produit.statut = 'supprime';
    await produit.save();

    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du produit',
      error: error.message
    });
  }
};

// Obtenir les produits d'un producteur
exports.getProduitsByProducteur = async (req, res) => {
  try {
    const { producteurId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const produits = await Produit.find({
      producteur: producteurId,
      statut: 'disponible'
    })
    .populate('producteur', 'nom prenom reputation')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(skip);

    const total = await Produit.countDocuments({
      producteur: producteurId,
      statut: 'disponible'
    });

    res.json({
      success: true,
      data: {
        produits,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des produits du producteur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits du producteur',
      error: error.message
    });
  }
};

// Ajouter une évaluation à un produit
exports.addEvaluation = async (req, res) => {
  try {
    const { note, commentaire } = req.body;
    const produitId = req.params.id;

    const produit = await Produit.findById(produitId);
    if (!produit) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Vérifier que l'utilisateur n'a pas déjà évalué ce produit
    const evaluationExistante = produit.evaluations.find(
      eval => eval.utilisateur.toString() === req.user.userId
    );

    if (evaluationExistante) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà évalué ce produit'
      });
    }

    // Ajouter l'évaluation
    produit.evaluations.push({
      utilisateur: req.user.userId,
      note,
      commentaire
    });

    await produit.save();

    // Mettre à jour les statistiques
    produit.statistiques.noteMoyenne = produit.calculerNoteMoyenne();
    await produit.save();

    // Populate pour la réponse
    await produit.populate('evaluations.utilisateur', 'nom prenom');

    res.json({
      success: true,
      message: 'Évaluation ajoutée avec succès',
      data: { produit }
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout de l\'évaluation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout de l\'évaluation',
      error: error.message
    });
  }
};

// Obtenir les statistiques des produits
exports.getStatistiques = async (req, res) => {
  try {
    const stats = await Produit.aggregate([
      { $match: { statut: 'disponible' } },
      {
        $group: {
          _id: null,
          totalProduits: { $sum: 1 },
          prixMoyen: { $avg: '$prix.prixUnitaire' },
          prixMin: { $min: '$prix.prixUnitaire' },
          prixMax: { $max: '$prix.prixUnitaire' },
          produitsBio: {
            $sum: { $cond: ['$qualite.bio', 1, 0] }
          }
        }
      }
    ]);

    const statsParCategorie = await Produit.aggregate([
      { $match: { statut: 'disponible' } },
      {
        $group: {
          _id: '$categorie',
          nombre: { $sum: 1 },
          prixMoyen: { $avg: '$prix.prixUnitaire' }
        }
      },
      { $sort: { nombre: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        globales: stats[0] || {},
        parCategorie: statsParCategorie
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};