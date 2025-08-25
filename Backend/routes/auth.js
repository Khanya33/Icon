// backend/routes/auth.js
const express = require('express');
const { loginUser, loginAdmin, signupUser, loginGuest } = require('../Controllers/authController');

const router = express.Router();

// User routes
router.post('/login', loginUser);
router.post('/signup', signupUser);
router.post('/guest-login', loginGuest); // new guest login route

// Admin route
router.post('/admin/login', loginAdmin);

module.exports = router;
