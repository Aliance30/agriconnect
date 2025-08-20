const Interaction = require('../models/Interaction');
const Product = require('../models/Product');
const User = require('../models/User');

exports.likeProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const exists = await Interaction.findOne({ type: 'like', user: req.user.id, product: productId });
    if (exists) return res.status(400).json({ error: 'Déjà liké' });
    const interaction = await Interaction.create({ type: 'like', user: req.user.id, product: productId });
    await Product.findByIdAndUpdate(productId, { $inc: { likes: 1 } });
    const prod = await Product.findById(productId);
    await User.findByIdAndUpdate(prod.producer, { $inc: { likesReceived: 1 } });
    res.status(201).json(interaction);
  } catch (err) {
    res.status(500).json({ error: 'Like échoué' });
  }
};

exports.commentProduct = async (req, res) => {
  try {
    const { productId, text } = req.body;
    const interaction = await Interaction.create({ type: 'comment', user: req.user.id, product: productId, commentText: text });
    await Product.findByIdAndUpdate(productId, { $inc: { commentsCount: 1 } });
    res.status(201).json(interaction);
  } catch (err) {
    res.status(500).json({ error: 'Commentaire échoué' });
  }
};

exports.followProducer = async (req, res) => {
  try {
    const { producerId } = req.body;
    const exists = await Interaction.findOne({ type: 'follow', user: req.user.id, targetUser: producerId });
    if (exists) return res.status(400).json({ error: 'Déjà abonné' });
    const interaction = await Interaction.create({ type: 'follow', user: req.user.id, targetUser: producerId });
    await User.findByIdAndUpdate(producerId, { $addToSet: { followers: req.user.id } });
    res.status(201).json(interaction);
  } catch (err) {
    res.status(500).json({ error: 'Abonnement échoué' });
  }
};

