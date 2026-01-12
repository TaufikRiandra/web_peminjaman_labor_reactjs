// ============================================
// FILE: backend/test-connection.js
// Test Database Connection
// ============================================
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('\n🔍 Testing Database Connection...\n');
  console.log('Configuration:');
  console.log('- Host:', process.env.DB_HOST);
  console.log('- User:', process.env.DB_USER);
  console.log('- Database:', process.env.DB_NAME);
  console.log('- Password:', process.env.DB_PASSWORD ? '***hidden***' : 'NOT SET!');
  
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    
    console.log('\n✅ Database connection successful!');
    
    // Test query
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log(`✅ Found ${rows[0].count} users in database`);
    
    // Test tables
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`✅ Found ${tables.length} tables:`);
    tables.forEach(table => {
      console.log(`   - ${Object.values(table)[0]}`);
    });
    
    await connection.end();
    console.log('\n✨ All tests passed!\n');
    
  } catch (error) {
    console.error('\n❌ Database connection failed!');
    console.error('Error:', error.message);
    console.log('\n💡 Possible solutions:');
    console.log('1. Check if MySQL is running');
    console.log('2. Verify database credentials in .env file');
    console.log('3. Make sure database "lab_booking_system" exists');
    console.log('4. Check if user has proper permissions\n');
    process.exit(1);
  }
}

testConnection();