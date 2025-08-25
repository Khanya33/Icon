const express = require('express');
const router = express.Router();
const paypalClient = require('../services/paypalClient');
const paypalRequest = require('@paypal/checkout-server-sdk').orders.OrdersGetRequest;

router.post('/checkout', async (req, res) => {
  const { orderID, user_id, items } = req.body;

  try {
    // ✅ Use OrdersGetRequest to verify order after client-side capture
    const request = new paypalRequest(orderID);
    const response = await paypalClient.client().execute(request);

    const paypalOrder = response.result;

    if (paypalOrder.status === 'COMPLETED') {
      // ✅ Order verified as captured. You can store in DB here if needed.
      // Example: await saveOrderToDB({ user_id, items, paypalOrderId: paypalOrder.id });

      res.json({
        success: true,
        order: {
          id: paypalOrder.id,
          status: paypalOrder.status,
          payer: paypalOrder.payer || {},
          purchase_units: paypalOrder.purchase_units || [],
          paymentMethod: 'paypal',
        }
      });
    } else {
      res.status(400).json({ success: false, message: 'Payment not completed.' });
    }
  } catch (error) {
    console.error('❌ PayPal get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during payment verification.',
      error: error?.message || 'Unknown error'
    });
  }
});

module.exports = router;
