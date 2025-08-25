// backend/controllers/statsController.js
const db = require('../config/db');

const getAdminStats = async (req, res) => {
  try {
    const [[{ userCount }]] = await db.query('SELECT COUNT(*) AS userCount FROM users');
    const [[{ productCount }]] = await db.query('SELECT COUNT(*) AS productCount FROM products');
    const [[{ orderCount }]] = await db.query('SELECT COUNT(*) AS orderCount FROM orders');
    const [[{ totalRevenue }]] = await db.query('SELECT COALESCE(SUM(total),0) AS totalRevenue FROM orders');

    res.json({
      users: userCount,
      products: productCount,
      orders: orderCount,
      revenue: totalRevenue
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    res.status(500).json({ message: 'Server error while fetching stats' });
  }
};

module.exports = { getAdminStats };
