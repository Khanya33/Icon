const pool = require('../config/db.js');

exports.getAllProducts = async (req, res) => {
    try {
        const [rows] = await pool.query(`SELECT * FROM products`);
        res.status(200).json(rows);
    } catch (err) {
        console.error('Fetch error:', err);
        res.status(500).json({ message: 'Failed to fetch products' });
    }
};
