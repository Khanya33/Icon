const express = require('express');
const pool = require('../config/db.js');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.execute(`SELECT category_id, name FROM categories`);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching categories:', err);
        res.status(500).send('server error');
    }
});

module.exports = router;