const express = require('express');
const Commande = require('../models/Commande');
const Produit = require('../models/Produit');
const User = require('../models/User');
const router = express.Router();

// Middleware d'authentification
const auth = require('../middleware/auth');

// Créer une nouvelle commande
router.post('/', auth, async (req, res) => {
  try {
    const { produits, livraison, paiement } = req.body;

    // Vérifier que l'utilisateur est un commerçant
    if (req.user.role !== 'commercant') {
      return res.status(403).json({ message: 'Seuls les commerçants peuvent passer des commandes' });
    }

    // Calculer les montants
    let sousTotal = 0;
    const produitsCommande = [];

    for (const item of produits) {
      const produit = await Produit.findById(item.produit);
      if (!produit) {
        return res.status(404).json({ message: `Produit ${item.produit} non trouvé` });
      }

      if (produit.statut !== 'disponible') {
        return res.status(400).json({ message: `Produit ${produit.nom} non disponible` });
      }

      if (produit.production.quantiteDisponible < item.quantite) {
        return res.status(400).json({ message: `Quantité insuffisante pour ${produit.nom}` });
      }

      const prixTotal = item.quantite * produit.prix.prixUnitaire;
      sousTotal += prixTotal;

      produitsCommande.push({
        produit: item.produit,
        quantite: item.quantite,
        prixUnitaire: produit.prix.prixUnitaire,
        prixTotal
      });

      // Mettre à jour la quantité disponible
      produit.production.quantiteDisponible -= item.quantite;
      if (produit.production.quantiteDisponible === 0) {
        produit.statut = 'epuise';
      }
      await produit.save();
    }

    const fraisLivraison = livraison?.fraisLivraison || 0;
    const tva = sousTotal * 0.20; // 20% de TVA
    const total = sousTotal + fraisLivraison + tva;

    // Créer la commande
    const commande = new Commande({
      acheteur: req.user.userId,
      vendeur: produitsCommande[0].produit.producteur, // Supposons un seul vendeur pour simplifier
      produits: produitsCommande,
      livraison,
      montant: {
        sousTotal,
        fraisLivraison,
        tva,
        total
      },
      paiement: {
        methode: paiement.methode,
        statut: 'en_attente'
      }
    });

    await commande.save();

    res.status(201).json({
      message: 'Commande créée avec succès',
      commande
    });

  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir les commandes de l'utilisateur
router.get('/mes-commandes', auth, async (req, res) => {
  try {
    const { statut, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filtres = {};
    if (statut) filtres.statut = statut;

    // Si c'est un producteur, chercher ses ventes
    if (req.user.role === 'producteur') {
      filtres.vendeur = req.user.userId;
    } else {
      // Si c'est un commerçant, chercher ses achats
      filtres.acheteur = req.user.userId;
    }

    const commandes = await Commande.find(filtres)
      .populate('acheteur', 'nom prenom email telephone')
      .populate('vendeur', 'nom prenom email telephone')
      .populate('produits.produit', 'nom categorie images')
      .sort({ dateCreation: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Commande.countDocuments(filtres);

    res.json({
      commandes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir une commande par ID
router.get('/:id', auth, async (req, res) => {
  try {
    const commande = await Commande.findById(req.params.id)
      .populate('acheteur', 'nom prenom email telephone adresse')
      .populate('vendeur', 'nom prenom email telephone adresse')
      .populate('produits.produit', 'nom categorie images caracteristiques')
      .populate('messages.expediteur', 'nom prenom');

    if (!commande) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    // Vérifier que l'utilisateur a accès à cette commande
    if (commande.acheteur._id.toString() !== req.user.userId && 
        commande.vendeur._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    res.json(commande);

  } catch (error) {
    console.error('Erreur lors de la récupération de la commande:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Mettre à jour le statut d'une commande
router.patch('/:id/statut', auth, async (req, res) => {
  try {
    const { statut } = req.body;
    const commande = await Commande.findById(req.params.id);

    if (!commande) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    // Vérifier que l'utilisateur est le vendeur
    if (commande.vendeur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    commande.statut = statut;
    commande.dateModification = new Date();

    // Si la commande est livrée, mettre à jour la date de livraison
    if (statut === 'livree') {
      commande.livraison.dateLivraisonEffective = new Date();
    }

    await commande.save();

    res.json({
      message: 'Statut mis à jour avec succès',
      commande
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Ajouter un message à une commande
router.post('/:id/messages', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const commande = await Commande.findById(req.params.id);

    if (!commande) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    // Vérifier que l'utilisateur a accès à cette commande
    if (commande.acheteur.toString() !== req.user.userId && 
        commande.vendeur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    commande.messages.push({
      expediteur: req.user.userId,
      message
    });

    await commande.save();

    res.json({
      message: 'Message ajouté avec succès',
      messages: commande.messages
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout du message:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Évaluer une commande
router.post('/:id/evaluation', auth, async (req, res) => {
  try {
    const { note, commentaire } = req.body;
    const commande = await Commande.findById(req.params.id);

    if (!commande) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    // Vérifier que l'utilisateur est l'acheteur
    if (commande.acheteur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    // Vérifier que la commande est livrée
    if (commande.statut !== 'livree') {
      return res.status(400).json({ message: 'La commande doit être livrée pour être évaluée' });
    }

    commande.evaluation = {
      note,
      commentaire,
      dateEvaluation: new Date()
    };

    await commande.save();

    // Mettre à jour la note du vendeur
    const vendeur = await User.findById(commande.vendeur);
    const totalNotes = vendeur.note * vendeur.nombreAvis + note;
    vendeur.nombreAvis += 1;
    vendeur.note = totalNotes / vendeur.nombreAvis;
    await vendeur.save();

    res.json({
      message: 'Évaluation ajoutée avec succès',
      evaluation: commande.evaluation
    });

  } catch (error) {
    console.error('Erreur lors de l\'évaluation:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Statistiques des commandes
router.get('/stats/commandes', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const role = req.user.role;

    const filtres = role === 'producteur' ? { vendeur: userId } : { acheteur: userId };

    const stats = await Commande.aggregate([
      { $match: filtres },
      {
        $group: {
          _id: null,
          totalCommandes: { $sum: 1 },
          montantTotal: { $sum: '$montant.total' },
          commandesLivrees: {
            $sum: { $cond: [{ $eq: ['$statut', 'livree'] }, 1, 0] }
          },
          commandesEnCours: {
            $sum: { $cond: [{ $in: ['$statut', ['en_attente', 'confirmee', 'en_preparation', 'expediee']] }, 1, 0] }
          }
        }
      }
    ]);

    const parStatut = await Commande.aggregate([
      { $match: filtres },
      {
        $group: {
          _id: '$statut',
          count: { $sum: 1 },
          montantTotal: { $sum: '$montant.total' }
        }
      }
    ]);

    res.json({
      globales: stats[0] || {},
      parStatut
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;