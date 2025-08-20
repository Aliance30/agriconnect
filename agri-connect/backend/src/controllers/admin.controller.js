const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

exports.getStats = async (req, res) => {
  try {
    const [producers, merchants, products, orders] = await Promise.all([
      User.countDocuments({ role: 'producer' }),
      User.countDocuments({ role: 'merchant' }),
      Product.countDocuments({}),
      Order.countDocuments({}),
    ]);
    const topProducts = await Product.find({}).sort({ ordersCount: -1 }).limit(10).select('name category ordersCount');
    res.json({ producers, merchants, products, orders, topProducts });
  } catch (err) {
    res.status(500).json({ error: 'Statistiques indisponibles' });
  }
};

