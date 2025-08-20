const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '7d' }
  );
}

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { role, firstName, lastName, company, email, phone, password, locality, profileBio } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email déjà utilisé' });
    if (!['producer', 'merchant', 'admin'].includes(role)) return res.status(400).json({ error: 'Rôle invalide' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ role, firstName, lastName, company, email, phone, passwordHash, locality, profileBio });
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user._id, role: user.role, email: user.email, firstName, lastName } });
  } catch (err) {
    res.status(500).json({ error: 'Inscription échouée' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Identifiants invalides' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Identifiants invalides' });
    const token = signToken(user);
    res.json({ token, user: { id: user._id, role: user.role, email: user.email, firstName: user.firstName, lastName: user.lastName } });
  } catch (err) {
    res.status(500).json({ error: 'Connexion échouée' });
  }
};

