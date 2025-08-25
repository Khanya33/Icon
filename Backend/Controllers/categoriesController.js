const pool = require('../config/db.js');

exports.getCategories = async (req, res) => {
    try {
        const [rows] = await pool.query(`SELECT category_id, name FROM categories`);
        res.status(200).json(rows);
    } catch (err) {
        console.error('Fetch error:', err);
        res.status(500).json({ message: 'Failed to fetch categorie' });
    }
};