const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
  const DB_HOST = process.env.DB_HOST || '127.0.0.1';
  const DB_USER = process.env.DB_USER || 'root';
  const DB_PASS = process.env.DB_PASS || 'admin';
  const DB_NAME = process.env.DB_NAME || 'store_rating_db';
  const DB_PORT = process.env.DB_PORT || 3306;

  // 1️⃣ Connect to MySQL without database to create it
  const connection = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    port: DB_PORT
  });

  try {
    // 2️⃣ Create database if it doesn't exist
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log('✅ Database created successfully');
  } catch (error) {
    console.error('❌ Failed to create database:', error.message);
    throw error;
  } finally {
    await connection.end();
  }

  // 3️⃣ Connect directly to the database
  const db = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    database: DB_NAME,
    port: DB_PORT
  });

  try {
    // 4️⃣ Create Users table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        address TEXT,
        role ENUM('admin','user','store_owner') NOT NULL DEFAULT 'user',
        store_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Users table created');

    // 5️⃣ Create Stores table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS stores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        address TEXT NOT NULL,
        owner_id INT NULL,
        average_rating DECIMAL(3,2) DEFAULT 0.00,
        total_ratings INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_name (name),
        INDEX idx_email (email),
        INDEX idx_rating (average_rating)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Stores table created');

    // 6️⃣ Create Ratings table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        store_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_store (user_id, store_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
        INDEX idx_store_rating (store_id, rating),
        INDEX idx_user_rating (user_id, rating)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Ratings table created');

    // 7️⃣ Add foreign key constraints for Stores
    await db.execute(`
      ALTER TABLE stores 
      ADD CONSTRAINT fk_store_owner 
      FOREIGN KEY (owner_id) REFERENCES users(id) 
      ON DELETE SET NULL
    `).catch(() => console.log('ℹ️ Store owner foreign key constraint already exists'));

    // 8️⃣ Add foreign key constraint for Users
    await db.execute(`
      ALTER TABLE users 
      ADD CONSTRAINT fk_user_store 
      FOREIGN KEY (store_id) REFERENCES stores(id) 
      ON DELETE SET NULL
    `).catch(() => console.log('ℹ️ User store foreign key constraint already exists'));

    console.log('✅ All tables and constraints created successfully');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    await db.end();
  }
}

// Run migration
if (require.main === module) {
  createDatabase()
    .then(() => {
      console.log('🎉 Database migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { createDatabase };
