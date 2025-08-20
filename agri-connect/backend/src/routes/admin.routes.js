const express = require('express');
const auth = require('../middleware/auth');
const { getStats } = require('../controllers/admin.controller');

const router = express.Router();

router.get('/stats', auth(['admin']), getStats);

module.exports = router;

