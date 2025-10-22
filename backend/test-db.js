require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  const config = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'starwave',
    port: 3306
  };

  console.log('Testing connection with:', config);

  try {
    const connection = await mysql.createConnection(config);
    console.log('✅ Connection successful!');
    
    // Test query
    const [rows] = await connection.execute('SHOW TABLES');
    console.log('📋 Tables in database:', rows);
    
    // Test users table
    const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
    console.log('👥 Users count:', users[0].count);
    
    // Check table structure
    const [columns] = await connection.execute('DESCRIBE users');
    console.log('🏗️ Table structure:');
    columns.forEach(col => {
      console.log(`  ${col.Field}: ${col.Type} ${col.Null === 'YES' ? '(nullable)' : '(not null)'} ${col.Key ? `[${col.Key}]` : ''}`);
    });
    
    // Test insert
    console.log('\n🧪 Testing insert...');
    try {
      await connection.execute(
        'INSERT INTO users (name, email, password, role, artist_name) VALUES (?, ?, ?, ?, ?)',
        ['Test User', 'test@example.com', 'hashedpassword123', 'listener', null]
      );
      console.log('✅ Insert test successful!');
      
      // Clean up test data
      await connection.execute('DELETE FROM users WHERE email = ?', ['test@example.com']);
      console.log('🧹 Test data cleaned up');
    } catch (insertError) {
      console.error('❌ Insert test failed:', insertError.message);
    }
    
    await connection.end();
  } catch (error) {
    console.error('❌ Connection failed:');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    console.error('Errno:', error.errno);
  }
}

testConnection();