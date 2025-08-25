// backend/controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const dotenv = require('dotenv');

dotenv.config();

// -------------------- LOGIN USER --------------------
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { user_id: user.user_id, isAdmin: false },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        phone_number: user.phone_number,
        address: user.address,
        created_at: user.created_at,
        isAdmin: false
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// -------------------- LOGIN ADMIN --------------------
const loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM admins WHERE email = ?', [email]);
    const admin = rows[0];
    if (!admin) return res.status(401).json({ message: 'Admin not found' });

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { admin_id: admin.admin_id, isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      token,
      user: {
        admin_id: admin.admin_id,
        username: admin.username,
        email: admin.email,
        isAdmin: true
      }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ message: 'Server error during admin login' });
  }
};

// -------------------- SIGNUP USER --------------------
const signupUser = async (req, res) => {
  const { full_name, username, email, password, phone_number, address } = req.body;
  if (!full_name || !username || !email || !password) {
    return res.status(400).json({ message: 'Full name, username, email, and password are required' });
  }
  try {
    const [existingEmail] = await db.query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existingEmail.length > 0) return res.status(409).json({ message: 'Email already registered' });

    const [existingUsername] = await db.query('SELECT user_id FROM users WHERE username = ?', [username]);
    if (existingUsername.length > 0) return res.status(409).json({ message: 'Username already taken' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await db.query(
      `INSERT INTO users (username, email, password_hash, full_name, phone_number, address) VALUES (?, ?, ?, ?, ?, ?)`,
      [username, email, hashedPassword, full_name, phone_number || null, address || null]
    );

    res.status(201).json({ message: 'Signup successful', user_id: userResult.insertId });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error during signup' });
  }
};

// -------------------- GUEST LOGIN --------------------
const loginGuest = async (req, res) => {
  try {
    const token = jwt.sign(
      { isGuest: true, isAdmin: false },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      token,
      user: {
        username: 'Guest',
        isGuest: true,
        isAdmin: false
      }
    });
  } catch (err) {
    console.error('Guest login error:', err);
    res.status(500).json({ message: 'Server error during guest login' });
  }
};

module.exports = {
  loginUser,
  loginAdmin,
  signupUser,
  loginGuest
};
