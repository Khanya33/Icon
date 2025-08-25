// backend/routes/products.js

const express = require('express');
const pool = require('../config/db.js'); // Adjust this path based on your setup

const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        p.*, 
        c.name AS category_name 
      FROM 
        products p 
      JOIN 
        categories c 
      ON 
        p.category_id = c.category_id
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching products with category names:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
