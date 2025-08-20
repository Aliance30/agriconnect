const express = require('express');
const auth = require('../middleware/auth');
const { likeProduct, commentProduct, followProducer } = require('../controllers/interaction.controller');

const router = express.Router();

router.post('/like', auth(['merchant']), likeProduct);
router.post('/comment', auth(['merchant']), commentProduct);
router.post('/follow', auth(['merchant']), followProducer);

module.exports = router;

