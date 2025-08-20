const Order = require('../models/Order');
const Product = require('../models/Product');

exports.createOrder = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId).populate('producer');
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    const order = await Order.create({
      product: product._id,
      producer: product.producer._id,
      merchant: req.user.id,
      quantity,
      priceAtOrder: product.price,
    });
    product.ordersCount += 1;
    await product.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Commande échouée' });
  }
};

exports.myOrders = async (req, res) => {
  try {
    const filter = req.user.role === 'producer' ? { producer: req.user.id } : { merchant: req.user.id };
    const orders = await Order.find(filter).populate('product').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de récupérer les commandes' });
  }
};

