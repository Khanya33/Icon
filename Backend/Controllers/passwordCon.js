const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const {
  findUserByEmail,
  setResetToken,
  findUserByToken,
  updatePassword,
} = require("../models/passwordDB.js");
const { sendEmail } = require("../services/emailService"); // Email service

// -------------------- FORGOT PASSWORD --------------------
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ message: "Email not found" });

    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "15m" });
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await setResetToken(email, token, expiry);

    const resetLink = `http://localhost:8080/reset-password/${encodeURIComponent(token)}`;
    const html = `
      <p>You requested a password reset.</p>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}">${resetLink}</a>
      <p>This link will expire in 15 minutes.</p>
    `;

    await sendEmail(email, "Password Reset - ICON Store", html);
    res.json({ message: "Password reset email sent!" });

  } catch (err) {
    console.error("Error in forgotPassword:", err);
    res.status(500).json({ message: "Error sending reset email" });
  }
};

// -------------------- RESET PASSWORD --------------------
const resetPassword = async (req, res) => {
  let { token, newPassword } = req.body;

  try {
    // Decode token in case it was URL-encoded
    token = decodeURIComponent(token);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await findUserByToken(decoded.email, token);
    if (!user) return res.status(400).json({ message: "Invalid or expired token" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updatePassword(decoded.email, hashedPassword);

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Error in resetPassword:", err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
};
