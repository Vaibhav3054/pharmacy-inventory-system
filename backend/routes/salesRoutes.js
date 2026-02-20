const express = require('express');
const router = express.Router();
const { getSales, getSale, createSale } = require('../controllers/salesController');

router.get('/', getSales);
router.get('/:id', getSale);
router.post('/', createSale);

module.exports = router;
