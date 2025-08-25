const checkoutNodeJssdk = require("@paypal/checkout-server-sdk");
require("dotenv").config(); // Load .env variables

function environment() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("❌ PayPal Client ID or Secret is missing in environment variables.");
  }

  return new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);
  // For production, use: new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret);
}

function client() {
  return new checkoutNodeJssdk.core.PayPalHttpClient(environment());
}

module.exports = { client };
