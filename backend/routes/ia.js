const express = require('express');
const ConseilIA = require('../models/ConseilIA');
const router = express.Router();

// Middleware d'authentification
const auth = require('../middleware/auth');

// Générer des conseils IA pour un producteur
router.post('/conseils', auth, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est un producteur
    if (req.user.role !== 'producteur') {
      return res.status(403).json({ message: 'Seuls les producteurs peuvent recevoir des conseils IA' });
    }

    const {
      localisation,
      climat,
      sol,
      superficie,
      irrigation
    } = req.body;

    // Simulation d'IA - Dans un vrai projet, cela serait connecté à un modèle ML
    const conseils = await genererConseilsIA({
      localisation,
      climat,
      sol,
      superficie,
      irrigation
    });

    // Sauvegarder les conseils
    const conseilIA = new ConseilIA({
      producteur: req.user.userId,
      donneesEntree: {
        localisation,
        climat,
        sol,
        superficie,
        irrigation
      },
      recommandations: conseils.recommandations,
      analyseMarche: conseils.analyseMarche,
      meteo: conseils.meteo
    });

    await conseilIA.save();

    res.status(201).json({
      message: 'Conseils IA générés avec succès',
      conseil: conseilIA
    });

  } catch (error) {
    console.error('Erreur lors de la génération des conseils IA:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir l'historique des conseils d'un producteur
router.get('/conseils', auth, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est un producteur
    if (req.user.role !== 'producteur') {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const { statut, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filtres = { producteur: req.user.userId };
    if (statut) filtres.statut = statut;

    const conseils = await ConseilIA.find(filtres)
      .sort({ dateCreation: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ConseilIA.countDocuments(filtres);

    res.json({
      conseils,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des conseils:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir un conseil spécifique
router.get('/conseils/:id', auth, async (req, res) => {
  try {
    const conseil = await ConseilIA.findById(req.params.id);

    if (!conseil) {
      return res.status(404).json({ message: 'Conseil non trouvé' });
    }

    // Vérifier que l'utilisateur est le propriétaire du conseil
    if (conseil.producteur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    res.json(conseil);

  } catch (error) {
    console.error('Erreur lors de la récupération du conseil:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Mettre à jour le statut d'un conseil
router.patch('/conseils/:id/statut', auth, async (req, res) => {
  try {
    const { statut } = req.body;
    const conseil = await ConseilIA.findById(req.params.id);

    if (!conseil) {
      return res.status(404).json({ message: 'Conseil non trouvé' });
    }

    // Vérifier que l'utilisateur est le propriétaire du conseil
    if (conseil.producteur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    conseil.statut = statut;
    
    if (statut === 'applique') {
      conseil.dateApplication = new Date();
    }

    await conseil.save();

    res.json({
      message: 'Statut mis à jour avec succès',
      conseil
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Évaluer un conseil IA
router.post('/conseils/:id/evaluation', auth, async (req, res) => {
  try {
    const { note, commentaire, applique, resultats } = req.body;
    const conseil = await ConseilIA.findById(req.params.id);

    if (!conseil) {
      return res.status(404).json({ message: 'Conseil non trouvé' });
    }

    // Vérifier que l'utilisateur est le propriétaire du conseil
    if (conseil.producteur.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    conseil.feedback = {
      note,
      commentaire,
      applique,
      resultats
    };
    conseil.dateEvaluation = new Date();

    await conseil.save();

    res.json({
      message: 'Évaluation ajoutée avec succès',
      feedback: conseil.feedback
    });

  } catch (error) {
    console.error('Erreur lors de l\'évaluation:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir des prévisions météo
router.get('/meteo/:lat/:lng', auth, async (req, res) => {
  try {
    const { lat, lng } = req.params;
    
    // Simulation de données météo - Dans un vrai projet, cela serait connecté à une API météo
    const previsions = await genererPrevisionsMeteo(lat, lng);

    res.json({
      localisation: { latitude: parseFloat(lat), longitude: parseFloat(lng) },
      previsions
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des prévisions météo:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Obtenir l'analyse de marché
router.get('/marche', auth, async (req, res) => {
  try {
    const { localisation } = req.query;
    
    // Simulation d'analyse de marché - Dans un vrai projet, cela serait connecté à des données réelles
    const analyseMarche = await genererAnalyseMarche(localisation);

    res.json(analyseMarche);

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'analyse de marché:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Fonction pour générer des conseils IA (simulation)
async function genererConseilsIA(donnees) {
  const { localisation, climat, sol, superficie, irrigation } = donnees;
  
  // Simulation basée sur les données d'entrée
  const cultures = [];
  const techniques = [];
  const ameliorations = [];

  // Logique simple pour déterminer les cultures recommandées
  if (climat.temperatureMoyenne > 20 && climat.precipitation > 800) {
    cultures.push({
      nom: 'Tomates',
      score: 85,
      raison: 'Climat chaud et humide favorable',
      periodePlantation: { debut: 'Mars', fin: 'Mai' },
      rendementAttendu: { min: 25, max: 35, unite: 'tonnes/ha' },
      prixMarche: { min: 1.2, max: 2.0, devise: 'EUR/kg' }
    });
  }

  if (sol.ph > 6.5 && sol.ph < 7.5) {
    cultures.push({
      nom: 'Blé',
      score: 78,
      raison: 'Sol neutre adapté',
      periodePlantation: { debut: 'Octobre', fin: 'Novembre' },
      rendementAttendu: { min: 6, max: 8, unite: 'tonnes/ha' },
      prixMarche: { min: 0.18, max: 0.25, devise: 'EUR/kg' }
    });
  }

  // Techniques recommandées
  if (irrigation === 'aucune') {
    techniques.push({
      nom: 'Installation d\'irrigation goutte-à-goutte',
      description: 'Système d\'irrigation efficace pour économiser l\'eau',
      impact: 'positif',
      difficulte: 'moyenne'
    });
  }

  // Améliorations suggérées
  if (sol.matiereOrganique < 2) {
    ameliorations.push({
      type: 'Amendement organique',
      description: 'Ajout de compost pour améliorer la structure du sol',
      cout: 500,
      benefice: 'Amélioration de la fertilité et de la rétention d\'eau',
      priorite: 'haute'
    });
  }

  return {
    recommandations: { cultures, techniques, ameliorations },
    analyseMarche: {
      produitsDemandes: [
        {
          produit: 'Légumes bio',
          demande: 'forte',
          prixMoyen: 2.5,
          tendance: 'hausse'
        }
      ],
      conseilsCommercialisation: [
        'Privilégier les circuits courts',
        'Diversifier les cultures',
        'Miser sur la qualité bio'
      ]
    },
    meteo: {
      previsions: [
        {
          date: new Date(),
          temperature: { min: 15, max: 25 },
          precipitation: 5,
          humidite: 70,
          vent: 10
        }
      ],
      alertes: []
    }
  };
}

// Fonction pour générer des prévisions météo (simulation)
async function genererPrevisionsMeteo(lat, lng) {
  const previsions = [];
  const aujourdhui = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(aujourdhui);
    date.setDate(date.getDate() + i);
    
    previsions.push({
      date,
      temperature: { min: 10 + Math.random() * 15, max: 20 + Math.random() * 15 },
      precipitation: Math.random() * 20,
      humidite: 50 + Math.random() * 40,
      vent: Math.random() * 30
    });
  }
  
  return previsions;
}

// Fonction pour générer l'analyse de marché (simulation)
async function genererAnalyseMarche(localisation) {
  return {
    produitsDemandes: [
      {
        produit: 'Légumes frais',
        demande: 'forte',
        prixMoyen: 2.8,
        tendance: 'hausse'
      },
      {
        produit: 'Fruits de saison',
        demande: 'moyenne',
        prixMoyen: 3.2,
        tendance: 'stable'
      },
      {
        produit: 'Céréales',
        demande: 'forte',
        prixMoyen: 0.22,
        tendance: 'hausse'
      }
    ],
    conseilsCommercialisation: [
      'Privilégier les circuits courts pour maximiser les marges',
      'Diversifier les cultures pour réduire les risques',
      'Miser sur la qualité et les certifications bio',
      'Développer des partenariats avec les commerçants locaux'
    ]
  };
}

module.exports = router;