const User = require('../models/User');

exports.getProducersWithProducts = async (req, res) => {
  try {
    const producers = await User.find({ role: 'producer' }).select('firstName lastName email phone locality likesReceived');
    res.json(producers);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de lister les producteurs' });
  }
};

