const Product = require('../models/Product');

exports.randomTopDemanded = async (req, res) => {
  try {
    const products = await Product.aggregate([
      { $match: { ordersCount: { $gt: 0 } } },
      { $sort: { ordersCount: -1 } },
      { $limit: 50 },
      { $sample: { size: 20 } },
    ]);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Marché indisponible' });
  }
};

