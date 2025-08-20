const Product = require('../models/Product');
const User = require('../models/User');

exports.createProduct = async (req, res) => {
  try {
    const producerId = req.user.id;
    const { name, category, price, quantity, locality, date } = req.body;
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    const product = await Product.create({ producer: producerId, name, category, price, quantity, locality, date, photoUrl });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Création du produit échouée' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    if (req.file) updates.photoUrl = `/uploads/${req.file.filename}`;
    const product = await Product.findOneAndUpdate({ _id: id, producer: req.user.id }, updates, { new: true });
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Mise à jour du produit échouée' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findOneAndDelete({ _id: id, producer: req.user.id });
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Suppression du produit échouée' });
  }
};

exports.listProducts = async (req, res) => {
  try {
    const { category, locality, sortBy = 'createdAt', order = 'desc' } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (locality) filter.locality = locality;
    const sort = { [sortBy]: order === 'asc' ? 1 : -1 };
    const products = await Product.find(filter).populate('producer', 'firstName lastName likesReceived').sort(sort).limit(100);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Liste des produits indisponible' });
  }
};

exports.listByProducer = async (req, res) => {
  try {
    const { producerId } = req.params;
    const products = await Product.find({ producer: producerId }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de récupérer les produits' });
  }
};

