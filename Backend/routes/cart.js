// routes/cart.js
const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateQuantity,
  removeFromCart
} = require('../Controllers/cartCon');

// GET /api/cart/:user_id → get all items in a user’s cart
router.get('/:user_id', getCart);

// POST /api/cart → add item (auto-create cart if needed)
router.post('/', addToCart);

// PATCH /api/cart/:user_id/:products_id → update quantity
router.patch('/:user_id/:products_id', updateQuantity);

// DELETE /api/cart/:user_id/:products_id → remove item
router.delete('/:user_id/:products_id', removeFromCart);

module.exports = router;
