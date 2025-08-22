const axios = require('axios');

// Crop database with climate and soil requirements
const cropDatabase = {
  cereals: {
    wheat: {
      name: 'Blé',
      climate: ['temperate', 'continental'],
      soilType: ['loamy', 'clay'],
      temperature: { min: 10, max: 25 },
      rainfall: { min: 400, max: 800 },
      season: 'autumn',
      growthPeriod: 7, // months
      yield: { min: 3, max: 8 }, // tons/hectare
      market: { demand: 'high', price: 'stable' }
    },
    corn: {
      name: 'Maïs',
      climate: ['temperate', 'subtropical'],
      soilType: ['loamy', 'sandy'],
      temperature: { min: 15, max: 30 },
      rainfall: { min: 500, max: 1200 },
      season: 'spring',
      growthPeriod: 4,
      yield: { min: 5, max: 12 },
      market: { demand: 'high', price: 'volatile' }
    },
    rice: {
      name: 'Riz',
      climate: ['tropical', 'subtropical'],
      soilType: ['clay', 'loamy'],
      temperature: { min: 20, max: 35 },
      rainfall: { min: 1000, max: 2000 },
      season: 'spring',
      growthPeriod: 5,
      yield: { min: 4, max: 10 },
      market: { demand: 'very_high', price: 'stable' }
    }
  },
  vegetables: {
    tomato: {
      name: 'Tomate',
      climate: ['temperate', 'subtropical'],
      soilType: ['loamy', 'sandy'],
      temperature: { min: 18, max: 28 },
      rainfall: { min: 300, max: 600 },
      season: 'spring',
      growthPeriod: 3,
      yield: { min: 20, max: 80 },
      market: { demand: 'high', price: 'seasonal' }
    },
    potato: {
      name: 'Pomme de terre',
      climate: ['temperate', 'continental'],
      soilType: ['sandy', 'loamy'],
      temperature: { min: 12, max: 20 },
      rainfall: { min: 400, max: 700 },
      season: 'spring',
      growthPeriod: 4,
      yield: { min: 15, max: 45 },
      market: { demand: 'high', price: 'stable' }
    },
    onion: {
      name: 'Oignon',
      climate: ['temperate', 'continental'],
      soilType: ['loamy', 'sandy'],
      temperature: { min: 13, max: 24 },
      rainfall: { min: 350, max: 550 },
      season: 'spring',
      growthPeriod: 5,
      yield: { min: 20, max: 60 },
      market: { demand: 'medium', price: 'volatile' }
    }
  },
  fruits: {
    apple: {
      name: 'Pomme',
      climate: ['temperate', 'continental'],
      soilType: ['loamy', 'clay'],
      temperature: { min: 8, max: 25 },
      rainfall: { min: 600, max: 1000 },
      season: 'perennial',
      growthPeriod: 36, // months to first harvest
      yield: { min: 10, max: 50 },
      market: { demand: 'high', price: 'stable' }
    },
    orange: {
      name: 'Orange',
      climate: ['subtropical', 'mediterranean'],
      soilType: ['sandy', 'loamy'],
      temperature: { min: 15, max: 30 },
      rainfall: { min: 500, max: 1200 },
      season: 'perennial',
      growthPeriod: 36,
      yield: { min: 15, max: 40 },
      market: { demand: 'high', price: 'seasonal' }
    }
  }
};

// Weather data simulation (in production, this would call a real weather API)
const getWeatherData = async (latitude, longitude) => {
  try {
    // Simulate weather API call
    // In production, use OpenWeatherMap, WeatherAPI, or similar service
    return {
      temperature: {
        current: 22,
        average: 20,
        min: 15,
        max: 28
      },
      rainfall: {
        annual: 650,
        seasonal: 180
      },
      humidity: 65,
      climate: 'temperate',
      season: getCurrentSeason()
    };
  } catch (error) {
    console.error('Erreur récupération météo:', error);
    return null;
  }
};

// Get current season
const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
};

// Calculate crop suitability score
const calculateSuitability = (crop, conditions) => {
  let score = 0;
  let factors = [];

  // Climate compatibility
  if (crop.climate.includes(conditions.climate)) {
    score += 25;
    factors.push('Climat compatible');
  } else {
    factors.push('Climat non optimal');
  }

  // Soil type compatibility
  if (crop.soilType.includes(conditions.soilType)) {
    score += 20;
    factors.push('Sol adapté');
  } else {
    factors.push('Sol non optimal');
  }

  // Temperature range
  const tempScore = calculateRangeScore(
    conditions.temperature.average,
    crop.temperature.min,
    crop.temperature.max
  );
  score += tempScore * 20;
  factors.push(`Température: ${tempScore > 0.7 ? 'favorable' : 'défavorable'}`);

  // Rainfall
  const rainScore = calculateRangeScore(
    conditions.rainfall.annual,
    crop.rainfall.min,
    crop.rainfall.max
  );
  score += rainScore * 20;
  factors.push(`Pluviométrie: ${rainScore > 0.7 ? 'suffisante' : 'insuffisante'}`);

  // Seasonal timing
  if (crop.season === conditions.season || crop.season === 'perennial') {
    score += 15;
    factors.push('Saison appropriée');
  } else {
    factors.push('Saison non optimale');
  }

  return {
    score: Math.min(score, 100),
    factors
  };
};

// Calculate score for a value within a range
const calculateRangeScore = (value, min, max) => {
  if (value >= min && value <= max) {
    const center = (min + max) / 2;
    const distance = Math.abs(value - center);
    const maxDistance = (max - min) / 2;
    return 1 - (distance / maxDistance);
  }
  
  if (value < min) {
    const deficit = min - value;
    const tolerance = min * 0.2; // 20% tolerance
    return Math.max(0, 1 - (deficit / tolerance));
  }
  
  if (value > max) {
    const excess = value - max;
    const tolerance = max * 0.2;
    return Math.max(0, 1 - (excess / tolerance));
  }
  
  return 0;
};

// Main AI advisor function
const getCropRecommendations = async (userLocation, userPreferences = {}) => {
  try {
    const { latitude, longitude, soilType, farmSize } = userLocation;
    
    // Get weather data
    const weatherData = await getWeatherData(latitude, longitude);
    if (!weatherData) {
      throw new Error('Impossible de récupérer les données météorologiques');
    }

    const conditions = {
      climate: weatherData.climate,
      soilType: soilType.toLowerCase(),
      temperature: weatherData.temperature,
      rainfall: weatherData.rainfall,
      season: weatherData.season
    };

    const recommendations = [];

    // Analyze each crop
    Object.entries(cropDatabase).forEach(([category, crops]) => {
      Object.entries(crops).forEach(([cropKey, crop]) => {
        const suitability = calculateSuitability(crop, conditions);
        
        if (suitability.score >= 40) { // Only recommend crops with reasonable suitability
          const expectedYield = calculateExpectedYield(crop, suitability.score, farmSize);
          const profitability = calculateProfitability(crop, expectedYield);
          
          recommendations.push({
            crop: cropKey,
            name: crop.name,
            category,
            suitabilityScore: Math.round(suitability.score),
            factors: suitability.factors,
            expectedYield,
            profitability,
            growthPeriod: crop.growthPeriod,
            marketInfo: crop.market,
            tips: generateTips(crop, conditions, suitability.score)
          });
        }
      });
    });

    // Sort by suitability score
    recommendations.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

    return {
      success: true,
      location: userLocation,
      conditions,
      recommendations: recommendations.slice(0, 10), // Top 10 recommendations
      analysisDate: new Date(),
      nextAnalysis: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    };

  } catch (error) {
    console.error('Erreur analyse IA:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Calculate expected yield based on suitability
const calculateExpectedYield = (crop, suitabilityScore, farmSize) => {
  const baseYield = (crop.yield.min + crop.yield.max) / 2;
  const adjustedYield = baseYield * (suitabilityScore / 100);
  const totalYield = adjustedYield * farmSize;
  
  return {
    perHectare: Math.round(adjustedYield * 10) / 10,
    total: Math.round(totalYield * 10) / 10,
    unit: 'tonnes'
  };
};

// Calculate profitability estimate
const calculateProfitability = (crop, expectedYield) => {
  // Simplified profitability calculation
  const pricePerTonne = {
    wheat: 200, corn: 180, rice: 350,
    tomato: 800, potato: 300, onion: 400,
    apple: 1200, orange: 600
  };

  const price = pricePerTonne[Object.keys(pricePerTonne).find(key => 
    crop.name.toLowerCase().includes(key.toLowerCase())
  )] || 500;

  const revenue = expectedYield.total * price;
  const costs = expectedYield.total * price * 0.4; // Estimate 40% costs
  const profit = revenue - costs;

  return {
    estimatedRevenue: Math.round(revenue),
    estimatedCosts: Math.round(costs),
    estimatedProfit: Math.round(profit),
    profitMargin: Math.round((profit / revenue) * 100),
    currency: 'EUR'
  };
};

// Generate cultivation tips
const generateTips = (crop, conditions, suitabilityScore) => {
  const tips = [];

  if (suitabilityScore < 70) {
    tips.push('Considérez des variétés résistantes adaptées à votre climat');
  }

  if (conditions.rainfall.annual < crop.rainfall.min) {
    tips.push('Planifiez un système d\'irrigation supplémentaire');
  }

  if (conditions.temperature.average < crop.temperature.min) {
    tips.push('Utilisez des serres ou tunnels pour prolonger la saison');
  }

  if (crop.season !== conditions.season) {
    tips.push(`Meilleure période de plantation: ${crop.season}`);
  }

  tips.push('Effectuez une analyse de sol avant la plantation');
  tips.push('Consultez les prix du marché local avant de décider');

  return tips;
};

// Get market trends (simplified)
const getMarketTrends = async (cropType) => {
  try {
    // In production, this would call market data APIs
    return {
      currentPrice: 250,
      priceChange: '+5%',
      demand: 'high',
      forecast: 'stable',
      bestMarkets: ['Local', 'Export', 'Processing']
    };
  } catch (error) {
    console.error('Erreur données marché:', error);
    return null;
  }
};

module.exports = {
  getCropRecommendations,
  getMarketTrends,
  cropDatabase
};