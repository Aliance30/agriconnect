const express = require('express');
const auth = require('../middleware/auth');
const { createOrder, myOrders } = require('../controllers/order.controller');

const router = express.Router();

router.post('/', auth(['merchant']), createOrder);
router.get('/mine', auth(['producer', 'merchant']), myOrders);

module.exports = router;

