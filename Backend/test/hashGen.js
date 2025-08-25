// test/hashGen.js
const bcrypt = require('bcrypt');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

// Load environment variables from the correct path
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const saltRounds = 10;

// Create a direct database connection for this script
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
};

// Admins whose passwords you want to update
const adminsToUpdate = [
  { admin_id: 1, password: 'Pass123' }
];

async function updateAdminPasswords() {
  const connection = await mysql.createConnection(dbConfig);
  
  for (const admin of adminsToUpdate) {
    try {
      // Hash the plain-text password
      const hashed = await bcrypt.hash(admin.password, saltRounds);

      // Update the admin record
      const [result] = await connection.execute(
        'UPDATE admins SET password_hash = ? WHERE admin_id = ?',
        [hashed, admin.admin_id]
      );

      if (result.affectedRows > 0) {
        console.log(`✅ Updated password for admin_id ${admin.admin_id}`);
      } else {
        console.warn(`⚠️ No matching admin found for admin_id ${admin.admin_id}`);
      }
    } catch (err) {
      console.error(`❌ Failed to update admin_id ${admin.admin_id}:`, err);
    }
  }

  // Close the connection
  await connection.end();
}

updateAdminPasswords();