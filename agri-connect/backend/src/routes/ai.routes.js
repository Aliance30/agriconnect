const express = require('express');
const auth = require('../middleware/auth');
const { chat } = require('../controllers/ai.controller');

const router = express.Router();

router.post('/chat', auth(['producer', 'merchant']), chat);

module.exports = router;

