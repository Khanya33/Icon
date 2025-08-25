const express = require('express');
const pool = require('../config/db');
const { addToWishlist } = require('../Controllers/wishlistController');

const router = express.Router();

// ✅ Fetch wishlist items for a specific user with product details
router.get('/', async (req, res) => {
  const { user_id } = req.query;

  if (!user_id) {
    return res.status(400).json({ message: 'Missing user_id in query params' });
  }

  try {
    const [rows] = await pool.query(`
      SELECT w.*, p.name, p.image_url, p.description, p.price
      FROM wishlists w
      JOIN products p ON w.products_id = p.products_id
      WHERE w.user_id = ?
    `, [user_id]);

    res.status(200).json(rows);
  } catch (err) {
    console.error('Fetch wishlist error:', err);
    res.status(500).json({ message: 'Failed to fetch wishlist' });
  }
});

router.post('/', addToWishlist);

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM wishlists WHERE wishlist_id = ?', [id]);
    res.status(200).json({ message: 'Wishlist item deleted' });
  } catch (err) {
    console.error('Delete wishlist error:', err);
    res.status(500).json({ message: 'Failed to delete wishlist item' });
  }
});

module.exports = router;
