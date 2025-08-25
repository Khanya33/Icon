const {
  getCartByUserId,
  createCartForUser,
  addToCart,
  deactivateCartItem
} = require("../models/cartDB.js");

// Utility: Ensure a cart exists for a given user
const ensureCartExists = async (user_id) => {
  const { cart_id } = await getCartByUserId(user_id);
  if (!cart_id) {
    return await createCartForUser(user_id);
  }
  return cart_id;
};

// GET /api/cart/:user_id
const getCart = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const { cart_id, items } = await getCartByUserId(user_id);
    res.status(200).json({ cart_id, items });
  } catch (err) {
    console.error("Get cart error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/cart
const addToCartHandler = async (req, res) => {
  try {
    const { user_id, products_id, quantity } = req.body;

    if (!user_id || !products_id || !quantity) {
      return res
        .status(400)
        .json({ error: "Missing required fields: user_id, products_id, and quantity are all required" });
    }

    console.log(`Adding to cart: user_id=${user_id}, products_id=${products_id}, quantity=${quantity}`);

    const cart_id = await ensureCartExists(user_id);
    await addToCart(cart_id, products_id, quantity);

    res.status(201).json({ message: "Added to cart" });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/cart/:user_id/:products_id
const updateQuantity = async (req, res) => {
  try {
    const { user_id, products_id } = req.params;
    const { quantity } = req.body;

    if (!user_id || !products_id || !quantity) {
      return res.status(400).json({ error: "User ID, product ID, and quantity are required" });
    }

    const cart_id = await ensureCartExists(user_id);

    console.log(`Updating quantity: cart_id=${cart_id}, products_id=${products_id}, quantity=${quantity}`);

    // reuse addToCart for "upsert" behavior
    await addToCart(cart_id, products_id, quantity, true); // pass true if you want overwrite behavior

    res.json({ message: "Quantity updated" });
  } catch (err) {
    console.error("Update quantity error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/cart/:user_id/:products_id
const removeFromCart = async (req, res) => {
  try {
    const { user_id, products_id } = req.params;

    if (!user_id || !products_id) {
      return res.status(400).json({ error: "User ID and Product ID are required" });
    }

    const cart_id = await ensureCartExists(user_id);

    console.log(`Removing from cart: cart_id=${cart_id}, products_id=${products_id}`);

    await deactivateCartItem(cart_id, products_id);
    res.json({ message: "Removed from cart" });
  } catch (err) {
    console.error("Remove from cart error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  getCart,
  addToCart: addToCartHandler,
  updateQuantity,
  removeFromCart
};
