const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/products', require('./product.routes'));
router.use('/orders', require('./order.routes'));
router.use('/interactions', require('./interaction.routes'));
router.use('/follows', require('./follow.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/ai', require('./ai.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/market', require('./market.routes'));

module.exports = router;

