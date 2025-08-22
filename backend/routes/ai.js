const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { getCropRecommendations, getMarketTrends, cropDatabase } = require('../utils/aiAdvisor');

const router = express.Router();

// Get crop recommendations
router.post('/recommendations', authenticateToken, requireRole('producer'), [
  body('location.latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude invalide'),
  body('location.longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude invalide'),
  body('location.soilType')
    .isIn(['sandy', 'loamy', 'clay', 'silt'])
    .withMessage('Type de sol invalide'),
  body('location.farmSize')
    .isFloat({ min: 0.1 })
    .withMessage('Taille de ferme invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { location, preferences = {} } = req.body;
    
    // Get AI recommendations
    const recommendations = await getCropRecommendations(location, preferences);
    
    if (!recommendations.success) {
      return res.status(500).json({
        success: false,
        message: recommendations.error || 'Erreur lors de l\'analyse IA'
      });
    }

    res.json({
      success: true,
      message: 'Recommandations générées avec succès',
      data: recommendations
    });

  } catch (error) {
    console.error('Erreur recommandations IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'analyse IA'
    });
  }
});

// Get market trends for specific crop
router.get('/market-trends/:cropType', authenticateToken, async (req, res) => {
  try {
    const { cropType } = req.params;
    
    // Validate crop type
    const validCrops = Object.keys(cropDatabase).reduce((acc, category) => {
      return acc.concat(Object.keys(cropDatabase[category]));
    }, []);

    if (!validCrops.includes(cropType)) {
      return res.status(400).json({
        success: false,
        message: 'Type de culture invalide'
      });
    }

    const trends = await getMarketTrends(cropType);
    
    if (!trends) {
      return res.status(500).json({
        success: false,
        message: 'Impossible de récupérer les données du marché'
      });
    }

    res.json({
      success: true,
      message: 'Tendances du marché récupérées',
      data: {
        crop: cropType,
        trends,
        updatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Erreur tendances marché:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des tendances'
    });
  }
});

// Get crop database information
router.get('/crops', async (req, res) => {
  try {
    const { category, search } = req.query;
    
    let crops = cropDatabase;
    
    // Filter by category if specified
    if (category && cropDatabase[category]) {
      crops = { [category]: cropDatabase[category] };
    }
    
    // Search in crop names if specified
    if (search) {
      const searchTerm = search.toLowerCase();
      const filteredCrops = {};
      
      Object.entries(crops).forEach(([cat, categorycrops]) => {
        const matchingCrops = {};
        Object.entries(categorycrops).forEach(([key, crop]) => {
          if (crop.name.toLowerCase().includes(searchTerm) || 
              key.toLowerCase().includes(searchTerm)) {
            matchingCrops[key] = crop;
          }
        });
        
        if (Object.keys(matchingCrops).length > 0) {
          filteredCrops[cat] = matchingCrops;
        }
      });
      
      crops = filteredCrops;
    }

    res.json({
      success: true,
      message: 'Base de données des cultures récupérée',
      data: crops
    });

  } catch (error) {
    console.error('Erreur base données cultures:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Get crop categories
router.get('/categories', (req, res) => {
  try {
    const categories = Object.keys(cropDatabase).map(key => ({
      key,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      count: Object.keys(cropDatabase[key]).length
    }));

    res.json({
      success: true,
      message: 'Catégories récupérées',
      data: categories
    });

  } catch (error) {
    console.error('Erreur catégories:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Get detailed crop information
router.get('/crops/:category/:cropKey', async (req, res) => {
  try {
    const { category, cropKey } = req.params;
    
    if (!cropDatabase[category] || !cropDatabase[category][cropKey]) {
      return res.status(404).json({
        success: false,
        message: 'Culture non trouvée'
      });
    }

    const crop = cropDatabase[category][cropKey];
    
    // Get market trends if available
    let marketTrends = null;
    try {
      marketTrends = await getMarketTrends(cropKey);
    } catch (error) {
      console.log('Tendances marché non disponibles pour', cropKey);
    }

    res.json({
      success: true,
      message: 'Informations détaillées récupérées',
      data: {
        key: cropKey,
        category,
        ...crop,
        marketTrends
      }
    });

  } catch (error) {
    console.error('Erreur détails culture:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Agricultural tips and best practices
router.get('/tips/:cropKey', async (req, res) => {
  try {
    const { cropKey } = req.params;
    
    // Find crop in database
    let foundCrop = null;
    let category = null;
    
    Object.entries(cropDatabase).forEach(([cat, crops]) => {
      if (crops[cropKey]) {
        foundCrop = crops[cropKey];
        category = cat;
      }
    });

    if (!foundCrop) {
      return res.status(404).json({
        success: false,
        message: 'Culture non trouvée'
      });
    }

    // Generate tips based on current season and crop requirements
    const currentSeason = getCurrentSeason();
    const tips = generateSeasonalTips(foundCrop, currentSeason);

    res.json({
      success: true,
      message: 'Conseils récupérés',
      data: {
        crop: cropKey,
        name: foundCrop.name,
        category,
        currentSeason,
        tips
      }
    });

  } catch (error) {
    console.error('Erreur conseils:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Helper function to get current season
const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
};

// Helper function to generate seasonal tips
const generateSeasonalTips = (crop, season) => {
  const tips = [];
  
  const generalTips = {
    spring: [
      'Préparez le sol en ajoutant du compost',
      'Vérifiez la qualité des semences',
      'Planifiez l\'irrigation pour la saison'
    ],
    summer: [
      'Surveillez l\'arrosage régulièrement',
      'Protégez les cultures de la chaleur excessive',
      'Contrôlez les ravageurs et maladies'
    ],
    autumn: [
      'Préparez la récolte',
      'Planifiez le stockage des produits',
      'Préparez les sols pour l\'hiver'
    ],
    winter: [
      'Entretenez les équipements',
      'Planifiez les cultures de la prochaine saison',
      'Formez-vous sur de nouvelles techniques'
    ]
  };

  // Add general seasonal tips
  tips.push(...generalTips[season]);

  // Add crop-specific tips based on growth period and season
  if (crop.season === season || crop.season === 'perennial') {
    tips.push(`Période optimale pour ${crop.name}`);
    tips.push(`Rendement attendu: ${crop.yield.min}-${crop.yield.max} tonnes/hectare`);
  }

  // Add soil-specific tips
  tips.push(`Sol recommandé: ${crop.soilType.join(', ')}`);
  
  // Add climate tips
  tips.push(`Température optimale: ${crop.temperature.min}°C - ${crop.temperature.max}°C`);

  return tips;
};

module.exports = router;