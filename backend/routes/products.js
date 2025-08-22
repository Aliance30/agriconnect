const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Product = require('../models/Product');
const { authenticateToken, requireRole, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get all products (public with optional auth for favorites)
router.get('/', optionalAuth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide'),
  query('category').optional().isString().withMessage('Catégorie invalide'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Prix minimum invalide'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Prix maximum invalide'),
  query('location').optional().isString().withMessage('Localisation invalide'),
  query('organic').optional().isBoolean().withMessage('Filtre bio invalide'),
  query('sort').optional().isIn(['price_asc', 'price_desc', 'date_desc', 'date_asc', 'rating_desc']).withMessage('Tri invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Paramètres invalides',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 12,
      category,
      subcategory,
      minPrice,
      maxPrice,
      location,
      organic,
      search,
      sort = 'date_desc'
    } = req.query;

    // Build query
    const query = { status: 'active' };

    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    if (organic === 'true') query['quality.organic'] = true;
    if (location) {
      query.$or = [
        { 'location.farmLocation': { $regex: location, $options: 'i' } },
        { 'location.pickupLocation': { $regex: location, $options: 'i' } }
      ];
    }

    // Price filter
    if (minPrice || maxPrice) {
      query['pricing.basePrice'] = {};
      if (minPrice) query['pricing.basePrice'].$gte = parseFloat(minPrice);
      if (maxPrice) query['pricing.basePrice'].$lte = parseFloat(maxPrice);
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'price_asc':
        sortOption = { 'pricing.basePrice': 1 };
        break;
      case 'price_desc':
        sortOption = { 'pricing.basePrice': -1 };
        break;
      case 'date_asc':
        sortOption = { createdAt: 1 };
        break;
      case 'rating_desc':
        sortOption = { 'ratings.average': -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('producer', 'name location.city ratings profile.avatar')
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(query)
    ]);

    // Add favorite status if user is authenticated
    if (req.user) {
      products.forEach(product => {
        product.isFavorite = product.favorites && 
          product.favorites.some(fav => fav.toString() === req.user._id.toString());
      });
    }

    res.json({
      success: true,
      message: 'Produits récupérés avec succès',
      data: products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Erreur récupération produits:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des produits'
    });
  }
});

// Get product by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('producer', 'name location ratings profile farmDetails businessDetails phone')
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Increment views
    await Product.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    // Add favorite status if user is authenticated
    if (req.user) {
      product.isFavorite = product.favorites && 
        product.favorites.some(fav => fav.toString() === req.user._id.toString());
    }

    res.json({
      success: true,
      message: 'Produit récupéré avec succès',
      data: product
    });

  } catch (error) {
    console.error('Erreur récupération produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du produit'
    });
  }
});

// Create new product (producers only)
router.post('/', authenticateToken, requireRole('producer'), [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Le nom doit contenir entre 2 et 100 caractères'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('La description doit contenir entre 10 et 1000 caractères'),
  body('category')
    .isIn(['cereals', 'vegetables', 'fruits', 'legumes', 'herbs', 'livestock', 'dairy', 'other'])
    .withMessage('Catégorie invalide'),
  body('subcategory')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Sous-catégorie invalide'),
  body('pricing.basePrice')
    .isFloat({ min: 0.01 })
    .withMessage('Prix invalide'),
  body('pricing.unit')
    .isIn(['kg', 'ton', 'piece', 'liter', 'bag', 'box'])
    .withMessage('Unité invalide'),
  body('availability.quantity')
    .isFloat({ min: 0.01 })
    .withMessage('Quantité invalide')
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

    const productData = {
      ...req.body,
      producer: req.user._id
    };

    const product = new Product(productData);
    await product.save();

    const populatedProduct = await Product.findById(product._id)
      .populate('producer', 'name location.city ratings profile.avatar');

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: populatedProduct
    });

  } catch (error) {
    console.error('Erreur création produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création du produit'
    });
  }
});

// Update product (owner only)
router.put('/:id', authenticateToken, requireRole('producer'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Check ownership
    if (product.producer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    const allowedUpdates = [
      'name', 'description', 'category', 'subcategory', 'images',
      'pricing', 'availability', 'quality', 'location', 'shipping',
      'specifications', 'status'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('producer', 'name location.city ratings profile.avatar');

    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      data: updatedProduct
    });

  } catch (error) {
    console.error('Erreur mise à jour produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du produit'
    });
  }
});

// Delete product (owner only)
router.delete('/:id', authenticateToken, requireRole('producer'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Check ownership
    if (product.producer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du produit'
    });
  }
});

// Get products by producer
router.get('/producer/:producerId', optionalAuth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide')
], async (req, res) => {
  try {
    const { producerId } = req.params;
    const { page = 1, limit = 12, status } = req.query;

    const query = { producer: producerId };
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('producer', 'name location.city ratings profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(query)
    ]);

    // Add favorite status if user is authenticated
    if (req.user) {
      products.forEach(product => {
        product.isFavorite = product.favorites && 
          product.favorites.some(fav => fav.toString() === req.user._id.toString());
      });
    }

    res.json({
      success: true,
      message: 'Produits du producteur récupérés avec succès',
      data: products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Erreur récupération produits producteur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Toggle favorite product
router.post('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    const userId = req.user._id;
    const favoriteIndex = product.favorites.indexOf(userId);

    if (favoriteIndex === -1) {
      // Add to favorites
      product.favorites.push(userId);
    } else {
      // Remove from favorites
      product.favorites.splice(favoriteIndex, 1);
    }

    await product.save();

    res.json({
      success: true,
      message: favoriteIndex === -1 ? 'Ajouté aux favoris' : 'Retiré des favoris',
      data: {
        isFavorite: favoriteIndex === -1,
        favoritesCount: product.favorites.length
      }
    });

  } catch (error) {
    console.error('Erreur favori:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Get user's favorite products
router.get('/favorites/list', authenticateToken, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide')
], async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find({ 
        favorites: req.user._id,
        status: 'active'
      })
        .populate('producer', 'name location.city ratings profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments({ 
        favorites: req.user._id,
        status: 'active'
      })
    ]);

    // Mark all as favorites
    products.forEach(product => {
      product.isFavorite = true;
    });

    res.json({
      success: true,
      message: 'Produits favoris récupérés avec succès',
      data: products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Erreur récupération favoris:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Get product categories with counts
router.get('/categories/stats', async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      message: 'Statistiques des catégories récupérées',
      data: categories
    });

  } catch (error) {
    console.error('Erreur statistiques catégories:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;