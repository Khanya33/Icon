// backend/routes/admin.js
const express = require('express');
const { getAdminStats } = require('../Controllers/statsController');
const router = express.Router();

router.get('/stats', getAdminStats);

module.exports = router;
