const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.get('/following', auth(['merchant']), async (req, res) => {
  try {
    const followedProducers = await User.find({ role: 'producer', followers: req.user.id }).select('firstName lastName email phone locality');
    res.json({ producers: followedProducers });
  } catch (err) {
    res.status(500).json({ error: 'Impossible de récupérer les suivis' });
  }
});

module.exports = router;

