const pool = require("../config/db.js"); // import pool directly

// Find a user by email
const findUserByEmail = async (email) => {
  const sql = `SELECT * FROM users WHERE email = ?`;
  const [rows] = await pool.query(sql, [email]);
  return rows[0];
};

// Set reset token and expiry
const setResetToken = async (email, token, expiry) => {
  const sql = `UPDATE users SET reset_token=?, reset_token_expiry=? WHERE email=?`;
  await pool.query(sql, [token, expiry, email]);
};

// Find user by email and token, ensure token hasn't expired
const findUserByToken = async (email, token) => {
  const sql = `
    SELECT * FROM users 
    WHERE email=? AND reset_token=? AND reset_token_expiry > NOW()
  `;
  const [rows] = await pool.query(sql, [email, token]);
  return rows[0];
};

// Update user's password and clear reset token/expiry
const updatePassword = async (email, hashedPassword) => {
  const sql = `
    UPDATE users 
    SET password_hash=?, reset_token=NULL, reset_token_expiry=NULL 
    WHERE email=?
  `;
  await pool.query(sql, [hashedPassword, email]);
};

module.exports = {
  findUserByEmail,
  setResetToken,
  findUserByToken,
  updatePassword,
};
