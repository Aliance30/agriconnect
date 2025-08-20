const express = require('express');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');
const { createProduct, updateProduct, deleteProduct, listProducts, listByProducer } = require('../controllers/product.controller');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

router.get('/', listProducts);
router.get('/producer/:producerId', listByProducer);
router.post('/', auth(['producer']), upload.single('photo'), createProduct);
router.put('/:id', auth(['producer']), upload.single('photo'), updateProduct);
router.delete('/:id', auth(['producer']), deleteProduct);

module.exports = router;

