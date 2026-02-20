const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getMedicines,
  getMedicine,
  createMedicine,
  updateMedicine,
  deleteMedicine
} = require('../controllers/medicineController');

const medicineValidation = [
  body('name').trim().notEmpty().withMessage('Medicine name is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('batchNumber').trim().notEmpty().withMessage('Batch number is required'),
  body('expiryDate').isISO8601().withMessage('Valid expiry date is required'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('supplierName').trim().notEmpty().withMessage('Supplier name is required')
];

router.get('/', getMedicines);
router.get('/:id', getMedicine);
router.post('/', medicineValidation, createMedicine);
router.put('/:id', medicineValidation, updateMedicine);
router.delete('/:id', deleteMedicine);

module.exports = router;
