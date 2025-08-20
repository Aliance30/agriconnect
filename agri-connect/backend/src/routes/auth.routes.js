const express = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/auth.controller');
const router = express.Router();

router.post(
  '/register',
  [
    body('role').isIn(['producer', 'merchant', 'admin']),
    body('firstName').notEmpty(),
    body('lastName').notEmpty(),
    body('email').isEmail(),
    body('phone').notEmpty(),
    body('password').isLength({ min: 6 }),
  ],
  register
);

router.post('/login', login);

module.exports = router;

