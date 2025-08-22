const express = require('express');
const router = express.Router();
const produitController = require('../controllers/produitController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Routes publiques
router.get('/', produitController.getProduits);
router.get('/statistiques', produitController.getStatistiques);
router.get('/:id', produitController.getProduitById);
router.get('/producteur/:producteurId', produitController.getProduitsByProducteur);

// Routes protégées
router.post('/', authenticateToken, requireRole(['producteur']), produitController.createProduit);
router.put('/:id', authenticateToken, requireRole(['producteur']), produitController.updateProduit);
router.delete('/:id', authenticateToken, requireRole(['producteur']), produitController.deleteProduit);

// Évaluations (tous les utilisateurs connectés)
router.post('/:id/evaluations', authenticateToken, produitController.addEvaluation);

module.exports = router;