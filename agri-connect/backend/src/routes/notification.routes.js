const express = require('express');
const auth = require('../middleware/auth');
const Product = require('../models/Product');
const User = require('../models/User');

const router = express.Router();

// Feed: latest products from producers the merchant follows
router.get('/feed', auth(['merchant']), async (req, res) => {
  try {
    const followedProducers = await User.find({ followers: req.user.id }).select('_id');
    const ids = followedProducers.map((u) => u._id);
    const products = await Product.find({ producer: { $in: ids } }).sort({ createdAt: -1 }).limit(50);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Notifications indisponibles' });
  }
});

module.exports = router;

