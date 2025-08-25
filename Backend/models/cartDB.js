const pool = require('../config/db.js');

// 1. Get cart by user id, including items
const getCartByUserId = async (userId) => {
  // Find the user's cart_id
  const [cartRows] = await pool.query(
    'SELECT cart_id FROM cart WHERE user_id = ?',
    [userId]
  );
  if (!cartRows.length) return { cart_id: null, items: [] };

  const cartId = cartRows[0].cart_id;

  // Get all active cart items for this cart, with product details
  const [items] = await pool.query(
    `SELECT ci.items_id, ci.cart_id, ci.products_id, ci.quantity, p.name, p.price, p.image_url
     FROM cart_items ci
     JOIN products p ON ci.products_id = p.products_id
     WHERE ci.cart_id = ? AND ci.is_active = TRUE`,
    [cartId]
  );
  return { cart_id: cartId, items };
};

// 2. Create a new cart for a user (if none exists)
const createCartForUser = async (userId) => {
  const [result] = await pool.query(
    'INSERT INTO cart (user_id) VALUES (?)',
    [userId]
  );
  return { cart_id: result.insertId };
};

// 3. Add or update an item in a cart
const addToCart = async (userId, products_id, quantity) => {
  // Check if user has a cart
  let [cartRows] = await pool.query(
    'SELECT cart_id FROM cart WHERE user_id = ?',
    [userId]
  );

  let cartId;
  if (cartRows.length === 0) {
    // Create new cart if none exists
    const [result] = await pool.query(
      'INSERT INTO cart (user_id) VALUES (?)',
      [userId]
    );
    cartId = result.insertId;
  } else {
    cartId = cartRows[0].cart_id;
  }

  // Check if item already exists and is active
  const [existing] = await pool.query(
    `SELECT items_id, quantity FROM cart_items 
     WHERE cart_id = ? AND products_id = ? AND is_active = TRUE`,
    [cartId, products_id]
  );

  if (existing.length) {
    // Update quantity for existing item
    await pool.query(
      `UPDATE cart_items SET quantity = quantity + ? WHERE items_id = ?`,
      [quantity, existing[0].items_id]
    );
  } else {
    // Insert new cart item
    await pool.query(
      `INSERT INTO cart_items (cart_id, products_id, quantity, is_active) VALUES (?, ?, ?, TRUE)`,
      [cartId, products_id, quantity]
    );
  }
};

// 4. Deactivate a cart item (soft delete)
const deactivateCartItem = async (cart_id, products_id) => {
  await pool.query(
    `UPDATE cart_items SET is_active = FALSE WHERE cart_id = ? AND products_id = ?`,
    [cart_id, products_id]
  );
};

module.exports = {
  getCartByUserId,
  createCartForUser,
  addToCart,
  deactivateCartItem
};
