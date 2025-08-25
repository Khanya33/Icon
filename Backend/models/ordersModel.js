const pool = require('../config/db');

// Insert a new order, return inserted order ID
const createOrder = async (userId, total, status = 'Pending', type = 'Current') => {
  const [result] = await pool.query(
    `INSERT INTO orders (user_id, total, status, type) VALUES (?, ?, ?, ?)`,
    [userId, total, status, type]
  );
  return result.insertId;
};

// Insert multiple order items
const addOrderItems = async (orderId, items) => {
  const queries = items.map(item => {
    return pool.query(
      `INSERT INTO order_items (order_id, products_id, quantity, price) VALUES (?, ?, ?, ?)`,
      [orderId, item.products_id, item.quantity, item.price]
    );
  });
  await Promise.all(queries);
};

// Optional: fetch orders for user (basic example)
const getOrdersByUserId = async (userId) => {
  const [orders] = await pool.query(
    `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
  return orders;
};

module.exports = {
  createOrder,
  addOrderItems,
  getOrdersByUserId,
};
