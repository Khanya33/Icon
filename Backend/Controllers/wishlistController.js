const pool = require('../config/db');

const addToWishlist = async (req, res) => {
  const { user_id, products_id } = req.body;

  if (!user_id || !products_id) {
    return res.status(400).json({ message: 'Missing user_id or products_id' });
  }

  try {
    const [existing] = await pool.query(
      `SELECT * FROM wishlists WHERE user_id = ? AND products_id = ?`,
      [user_id, products_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Product already exists in wishlist.' });
    }

    await pool.query(
      `INSERT INTO wishlists (user_id, products_id, added_at) VALUES (?, ?, NOW())`,
      [user_id, products_id]
    );

    res.status(201).json({ message: 'Product added to wishlist' });
  } catch (err) {
    console.error('Add to wishlist error:', err);
    res.status(500).json({ message: 'Failed to add product to wishlist' });
  }
};

module.exports = { addToWishlist };
