const Medicine = require('../models/Medicine');
const Sale = require('../models/Sale');

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Total medicines
    const totalMedicines = await Medicine.countDocuments();

    // Low stock (quantity < 10)
    const lowStockCount = await Medicine.countDocuments({ quantity: { $lt: 10 } });

    // Expired medicines
    const expiredCount = await Medicine.countDocuments({ expiryDate: { $lt: now } });

    // Expiring within 30 days (not yet expired)
    const expiringCount = await Medicine.countDocuments({
      expiryDate: { $gte: now, $lte: thirtyDaysFromNow }
    });

    // Today's sales
    const todaysSales = await Sale.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
    ]);

    const todayRevenue = todaysSales.length > 0 ? todaysSales[0].total : 0;
    const todaySalesCount = todaysSales.length > 0 ? todaysSales[0].count : 0;

    // Low stock medicines list
    const lowStockMedicines = await Medicine.find({ quantity: { $lt: 10 } })
      .select('name quantity category')
      .limit(5);

    // Expiring soon list
    const expiringSoonMedicines = await Medicine.find({
      expiryDate: { $gte: now, $lte: thirtyDaysFromNow }
    }).select('name expiryDate category').limit(5);

    res.json({
      success: true,
      data: {
        totalMedicines,
        lowStockCount,
        expiredCount,
        expiringCount,
        todayRevenue,
        todaySalesCount,
        lowStockMedicines,
        expiringSoonMedicines
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
