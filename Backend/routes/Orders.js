const express = require('express');
const router = express.Router();

// Import userController for order-related operations
const { createOrder, getOrdersOrById, deleteOrderOrItem } = require('../Controllers/orderController');

// Confirm route file is loading
console.log('✅ orders.js route file loaded');

// Test POST route
router.post('/test', (req, res) => {
  console.log('✅ POST /api/orders/test hit', req.body);
  res.status(200).json({ success: true, message: 'Test route is working.' });
});

// Submit an order
router.post('/submit', createOrder);

// Get all orders OR order by ID
router.get('/', getOrdersOrById);
router.get('/:orderId', getOrdersOrById);

// Optional manual order creation (already handled by /submit)
// router.post('/manual', createOrder);

// Delete an entire order
router.delete('/:orderId', deleteOrderOrItem);

// Delete an item from a specific order
router.delete('/:orderId/item/:itemId', deleteOrderOrItem);

module.exports = router;
