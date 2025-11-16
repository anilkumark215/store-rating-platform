const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME || 'store_rating_db',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('🌱 Starting database seeding...');

    // Hash passwords
    const adminPassword = await bcrypt.hash('Admin123!', 12);
    const userPassword = await bcrypt.hash('User123!', 12);
    const ownerPassword = await bcrypt.hash('Owner123!', 12);

    // Clear existing data (in reverse order due to foreign keys)
    await connection.execute('DELETE FROM ratings');
    await connection.execute('DELETE FROM stores');
    await connection.execute('DELETE FROM users');

    // Reset auto increment
    await connection.execute('ALTER TABLE ratings AUTO_INCREMENT = 1');
    await connection.execute('ALTER TABLE stores AUTO_INCREMENT = 1');
    await connection.execute('ALTER TABLE users AUTO_INCREMENT = 1');

    // Insert admin user
    const [adminResult] = await connection.execute(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      ['System Administrator', 'admin@storerating.com', adminPassword, '123 Admin Street, Admin City, AC 12345', 'admin']
    );
    console.log('✅ Admin user created');

    // Insert sample normal users
    const users = [
      ['John Smith Wilson Johnson Anderson', 'john.smith@email.com', userPassword, '456 User Lane, User City, UC 67890'],
      ['Jane Mary Elizabeth Doe Brown', 'jane.doe@email.com', userPassword, '789 Customer Ave, Customer Town, CT 54321'],
      ['Mike Robert James Davis Miller', 'mike.davis@email.com', userPassword, '321 Buyer Blvd, Buyer Borough, BB 98765'],
      ['Sarah Jennifer Wilson Garcia', 'sarah.wilson@email.com', userPassword, '654 Shopper St, Shopper City, SC 13579'],
      ['David Michael Thompson White', 'david.thompson@email.com', userPassword, '987 Consumer Court, Consumer City, CC 24680']
    ];

    for (const user of users) {
      await connection.execute(
        'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
        [...user, 'user']
      );
    }
    console.log('✅ Normal users created');

    // Insert sample stores
    const stores = [
      ['TechMart Electronics Store Central', 'contact@techmart.com', '100 Tech Street, Silicon Valley, SV 10001'],
      ['BookWorld Literary Emporium Plus', 'info@bookworld.com', '200 Literature Lane, Book City, BC 20002'],
      ['FashionHub Style Center Premium', 'hello@fashionhub.com', '300 Style Boulevard, Fashion District, FD 30003'],
      ['FoodMart Grocery Supermarket Max', 'support@foodmart.com', '400 Grocery Avenue, Food Town, FT 40004'],
      ['SportZone Athletic Equipment Pro', 'contact@sportzone.com', '500 Athletic Drive, Sports City, SC 50005'],
      ['HomeDecor Furniture Design Studio', 'info@homedecor.com', '600 Design Circle, Decor District, DD 60006']
    ];

    const storeOwners = [];
    for (let i = 0; i < stores.length; i++) {
      const store = stores[i];

      // Create store owner
      const ownerName = `Owner of ${store[0].split(' ')[0]}`;
      const ownerEmail = `owner.${store[0].toLowerCase().replace(/\s+/g, '.')}.manager@email.com`;
      const [ownerResult] = await connection.execute(
        'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
        [ownerName, ownerEmail, ownerPassword, store[2], 'store_owner']
      );

      // Create store
      const [storeResult] = await connection.execute(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [store[0], store[1], store[2], ownerResult.insertId]
      );

      // Update user's store_id
      await connection.execute(
        'UPDATE users SET store_id = ? WHERE id = ?',
        [storeResult.insertId, ownerResult.insertId]
      );

      storeOwners.push({ ownerId: ownerResult.insertId, storeId: storeResult.insertId });
    }
    console.log('✅ Stores and store owners created');

    // Insert sample ratings
    const ratings = [
      // TechMart ratings
      [2, 1, 5, 'Excellent products and fast shipping!'],
      [3, 1, 4, 'Good selection of electronics.'],
      [4, 1, 5, 'Outstanding customer service.'],
      [5, 1, 3, 'Average experience, could be better.'],
      [6, 1, 4, 'Quality products at good prices.'],

      // BookWorld ratings
      [2, 2, 4, 'Great collection of books!'],
      [3, 2, 5, 'Found rare books here. Highly recommended!'],
      [4, 2, 3, 'Good bookstore but limited new releases.'],
      [5, 2, 4, 'Cozy atmosphere for book lovers.'],

      // FashionHub ratings
      [2, 3, 3, 'Trendy clothes but overpriced.'],
      [3, 3, 4, 'Good fashion sense and variety.'],
      [4, 3, 5, 'Love their latest collection!'],
      [6, 3, 2, 'Poor quality for the price.'],

      // FoodMart ratings
      [2, 4, 5, 'Fresh groceries and competitive prices!'],
      [3, 4, 4, 'Well-stocked supermarket.'],
      [5, 4, 5, 'Best grocery store in the area!'],
      [6, 4, 4, 'Good variety of organic products.'],

      // SportZone ratings
      [3, 5, 4, 'Quality sports equipment.'],
      [4, 5, 5, 'Perfect for all my athletic needs!'],
      [5, 5, 3, 'Limited selection but good quality.'],

      // HomeDecor ratings
      [2, 6, 4, 'Beautiful furniture designs.'],
      [4, 6, 5, 'Transformed my home completely!'],
      [6, 6, 4, 'Good service and delivery.']
    ];

    for (const rating of ratings) {
      await connection.execute(
        'INSERT INTO ratings (user_id, store_id, rating, comment) VALUES (?, ?, ?, ?)',
        rating
      );
    }
    console.log('✅ Sample ratings created');

    // Update store average ratings and total counts
    await connection.execute(`
      UPDATE stores s SET 
        average_rating = (
          SELECT ROUND(AVG(rating), 2) 
          FROM ratings r 
          WHERE r.store_id = s.id
        ),
        total_ratings = (
          SELECT COUNT(*) 
          FROM ratings r 
          WHERE r.store_id = s.id
        )
      WHERE s.id IN (SELECT DISTINCT store_id FROM ratings)
    `);
    console.log('✅ Store ratings updated');

    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('📋 Default Credentials:');
    console.log('👑 Admin: admin@storerating.com / Admin123!');
    console.log('👤 User: anil.kumar@email.com / User123!');
    console.log('🏪 Store Owner: owner.techmart.electronics.store.central.manager@email.com / Owner123!');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

// Run seeding
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✨ Seeding process completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
