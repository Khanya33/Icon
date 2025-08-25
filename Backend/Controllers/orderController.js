const db = require('../config/db');

// Utility: Retry with exponential backoff
const withRetry = async (fn, retries = 3, delay = 500) => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0 && error.message.includes('Lock wait timeout exceeded')) {
      console.warn(`Lock wait timeout, retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

// Ensure each user has a cart (run at signup or login)
const ensureUserCart = async (user_id) => {
  const [rows] = await db.query('SELECT cart_id FROM cart WHERE user_id = ?', [user_id]);
  if (!rows.length) {
    await db.query('INSERT INTO cart (user_id) VALUES (?)', [user_id]);
  }
  return rows.length ? rows[0].cart_id : (await db.query('SELECT LAST_INSERT_ID() AS cart_id'))[0].cart_id;
};

// 1. GET Orders or Single Order (Grouped by ID)
const getOrdersOrById = async (req, res) => {
  const { orderId } = req.params;
  const { user_id } = req.query;

  try {
    let query = '';
    let params = [];

    if (orderId) {
      query = `
        SELECT
          o.order_id, o.status, o.total, o.created_at,
          oi.item_id AS order_item, oi.products_id, oi.quantity,
          p.name AS product_name, p.price AS product_price
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN products p ON oi.products_id = p.products_id
        WHERE o.order_id = ?
        ORDER BY o.created_at DESC
      `;
      params = [orderId];
    } else if (user_id) {
      query = `
        SELECT
          o.order_id, o.status, o.total, o.created_at,
          oi.item_id AS order_item, oi.products_id, oi.quantity,
          p.name AS product_name, p.price AS product_price
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN products p ON oi.products_id = p.products_id
        WHERE o.user_id = ?
        ORDER BY o.created_at DESC
      `;
      params = [user_id];
    } else {
      query = `
        SELECT
          o.order_id, o.status, o.total, o.created_at,
          oi.item_id AS order_item, oi.products_id, oi.quantity,
          p.name AS product_name, p.price AS product_price
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN products p ON oi.products_id = p.products_id
        ORDER BY o.created_at DESC
      `;
      params = [];
    }

    const [results] = await db.query(query, params);

    if ((orderId || user_id) && results.length === 0) {
      return res.status(404).json({ message: 'Order(s) not found.' });
    }

    // Group by order_id
    const grouped = results.reduce((acc, row) => {
      if (!acc[row.order_id]) {
        acc[row.order_id] = {
          order_id: row.order_id,
          status: row.status,
          total: Number(row.total || 0),
          created_at: row.created_at,
          items: []
        };
      }
      acc[row.order_id].items.push({
        item_id: row.order_item,
        products_id: row.products_id,
        quantity: row.quantity,
        name: row.product_name,
        price: Number(row.product_price || 0)
      });
      return acc;
    }, {});

    res.json({ orders: Object.values(grouped) });
  } catch (err) {
    console.error('Failed to fetch orders:', err);
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
};

// 2. Create Order (per-user cart)
const createOrder = async (req, res) => {
  const { user_id, items } = req.body;

  if (!user_id) {
    return res.status(400).json({ message: 'User ID is required to create an order.' });
  }
  if (!items || !items.length) {
    return res.status(400).json({ message: 'No items to order.' });
  }

  try {
    // Ensure user has a cart
    const cart_id = await ensureUserCart(user_id);

    const orderData = await withRetry(async () => {
      await db.query('START TRANSACTION');

      // Fetch product prices
      const productIds = items.map(item => item.product_id);
      const [products] = await db.query(
        `SELECT products_id, price FROM products WHERE products_id IN (?)`, [productIds]
      );

      if (products.length !== productIds.length) {
        await db.query('ROLLBACK');
        throw new Error('One or more products were not found.');
      }

      const productPrices = products.reduce((acc, p) => ({
        ...acc,
        [p.products_id]: p.price
      }), {});

      const calculatedTotal = items.reduce((sum, item) =>
        sum + ((productPrices[item.product_id] || 0) * item.quantity),
        0
      );

      // Insert order
      const [orderResult] = await db.query(
        `INSERT INTO orders (user_id, status, total, type, created_at)
         VALUES (?, ?, ?, 'Current', NOW())`,
        [user_id, 'Pending', calculatedTotal]
      );
      const orderId = orderResult.insertId;

      // Insert order items
      await Promise.all(items.map(({ product_id, quantity }) =>
        db.query(
          `INSERT INTO order_items (order_id, products_id, quantity, price)
           VALUES (?, ?, ?, ?)`,
          [orderId, product_id, quantity, (productPrices[product_id] || 0) * quantity]
        )
      ));

      // Optional: clear user's cart after placing order
      await db.query(`DELETE FROM cart_items WHERE cart_id = ?`, [cart_id]);

      await db.query('COMMIT');
      return { orderId, userIdUsed: user_id };
    });

    res.status(201).json({ message: 'Order created successfully', ...orderData });
  } catch (error) {
    console.error('Failed to create order:', error);
    res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
};

// 3. Delete Order or Item
const deleteOrderOrItem = async (req, res) => {
  const { orderId, itemId } = req.params;

  try {
    await withRetry(async () => {
      await db.query('START TRANSACTION');

      const [orders] = await db.query(`SELECT * FROM orders WHERE order_id = ?`, [orderId]);
      if (!orders.length) {
        await db.query('ROLLBACK');
        throw new Error('Order not found.');
      }

      if (itemId) {
        const [itemToDelete] = await db.query(
          `SELECT oi.quantity, p.price
           FROM order_items oi
           JOIN products p ON oi.products_id = p.products_id
           WHERE oi.item_id = ? AND oi.order_id = ?`,
          [itemId, orderId]
        );

        if (!itemToDelete.length) {
          await db.query('ROLLBACK');
          throw new Error('Order item not found.');
        }

        const { quantity, price } = itemToDelete[0];
        const amountToRemove = quantity * price;

        const [result] = await db.query(
          `DELETE FROM order_items WHERE item_id = ? AND order_id = ?`,
          [itemId, orderId]
        );
        if (!result.affectedRows) {
          await db.query('ROLLBACK');
          throw new Error('Order item not found.');
        }

        await db.query(
          `UPDATE orders SET total = total - ? WHERE order_id = ?`,
          [amountToRemove, orderId]
        );

        const [remainingItems] = await db.query(
          `SELECT COUNT(*) AS count FROM order_items WHERE order_id = ?`,
          [orderId]
        );

        if (!remainingItems[0].count) {
          await db.query(`DELETE FROM orders WHERE order_id = ?`, [orderId]);
        }
      } else {
        await db.query(`DELETE FROM order_items WHERE order_id = ?`, [orderId]);
        await db.query(`DELETE FROM orders WHERE order_id = ?`, [orderId]);
      }

      await db.query('COMMIT');
    });

    res.json({ message: 'Delete request handled successfully.' });
  } catch (error) {
    console.error('Failed to handle delete request:', error);
    res.status(500).json({ message: 'Failed to handle delete request', error: error.message });
  }
};

module.exports = {
  getOrdersOrById,
  createOrder,
  deleteOrderOrItem
};
