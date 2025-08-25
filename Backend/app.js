const express = require('express');
const app = express();
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

app.use(cors());
app.use(express.json());

// ✅ Serve frontend files (assuming your built Vue app is in 'dist')
const frontendPath = path.join(__dirname, 'dist');
app.use(express.static(frontendPath));

// ✅ Route imports
const authRoutes = require('./routes/auth.js');
const productRoutes = require('./routes/products.js');
const categoryRoutes = require('./routes/categories.js');
const orderRoutes = require('./routes/Orders.js');
const wishRoutes = require('./routes/wishlists.js');
const checkoutRoutes = require('./routes/checkout.js');
const cartRoutes = require('./routes/cart.js');
const adminRoutes = require('./routes/admin.js');
const passwordRoutes = require('./routes/passwordRoutes.js'); // ✅ NEW

// ✅ Mount API routes first
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishRoutes);
app.use('/api', checkoutRoutes);

// ✅ Cart routes
app.use('/api/cart', cartRoutes);

// ✅ Admin routes
app.use('/api/admin', adminRoutes);

// ✅ Password reset routes
app.use('/api/auth', passwordRoutes); // ✅ NEW (forgot-password & reset-password)

// ✅ Fallback for SPA (Vue router in history mode)
app.get('/*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// ✅ Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`=) Backend server is running on port ${PORT}`);
});
