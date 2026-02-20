const Sale = require('../models/Sale');
const Medicine = require('../models/Medicine');

// Get all sales
exports.getSales = async (req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: sales });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single sale
exports.getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }
    res.json({ success: true, data: sale });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a new sale
exports.createSale = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in sale' });
    }

    // Validate stock first before making any changes
    const saleItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicineId);
      if (!medicine) {
        return res.status(404).json({ success: false, message: `Medicine not found` });
      }
      if (medicine.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${medicine.name}". Available: ${medicine.quantity}`
        });
      }

      const subtotal = medicine.price * item.quantity;
      saleItems.push({
        medicine: medicine._id,
        medicineName: medicine.name,
        quantity: item.quantity,
        price: medicine.price,
        subtotal
      });
      totalAmount += subtotal;
    }

    // Deduct stock
    for (let i = 0; i < items.length; i++) {
      await Medicine.findByIdAndUpdate(
        items[i].medicineId,
        { $inc: { quantity: -items[i].quantity } }
      );
    }

    // Generate bill number and save sale
    const count = await Sale.countDocuments();
    const billNumber = `BILL-${Date.now()}-${String(count + 1).padStart(4, '0')}`;

    const sale = await Sale.create({
      billNumber,
      items: saleItems,
      totalAmount
    });

    res.status(201).json({ success: true, data: sale, message: 'Sale created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};