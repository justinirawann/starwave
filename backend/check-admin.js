const bcrypt = require('bcryptjs');
const { createConnection } = require('./database');
require('dotenv').config();

async function checkAdmin() {
  try {
    const connection = await createConnection();
    
    // Find admin user
    const [users] = await connection.execute(
      'SELECT * FROM users WHERE email = ?', ['admin@starwave.com']
    );
    
    if (users.length === 0) {
      console.log('❌ Admin not found!');
      await connection.end();
      return;
    }
    
    const admin = users[0];
    console.log('✅ Admin found:');
    console.log('ID:', admin.id);
    console.log('Name:', admin.name);
    console.log('Email:', admin.email);
    console.log('Role:', admin.role);
    
    // Test password
    const testPassword = 'admin123';
    const isMatch = await bcrypt.compare(testPassword, admin.password);
    
    console.log('Password test:', isMatch ? '✅ Valid' : '❌ Invalid');
    
    await connection.end();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkAdmin();