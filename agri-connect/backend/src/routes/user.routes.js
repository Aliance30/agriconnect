const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Public list of producers for marketplace
router.get('/producers', async (req, res) => {
  try {
    const producers = await User.find({ role: 'producer' }).select('firstName lastName email phone locality likesReceived');
    res.json(producers);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de lister les producteurs' });
  }
});

// Current user profile
router.get('/me', auth(['producer', 'merchant', 'admin']), async (req, res) => {
  try {
    const me = await User.findById(req.user.id).select('-passwordHash');
    res.json(me);
  } catch (err) {
    res.status(500).json({ error: 'Profil indisponible' });
  }
});

// Admin user management
router.get('/', auth(['admin']), async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de lister les utilisateurs' });
  }
});

router.delete('/:id', auth(['admin']), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Suppression échouée' });
  }
});

module.exports = router;

