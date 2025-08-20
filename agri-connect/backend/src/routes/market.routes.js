const express = require('express');
const { randomTopDemanded } = require('../controllers/market.controller');

const router = express.Router();

router.get('/top-demanded', randomTopDemanded);

module.exports = router;

