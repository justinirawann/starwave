const bcrypt = require('bcryptjs');
const { createConnection } = require('./database');
require('dotenv').config();

async function updateAdminPassword() {
  try {
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const connection = await createConnection();
    
    // Update admin password
    await connection.execute(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, 'admin@starwave.com']
    );
    
    console.log('✅ Admin password updated successfully!');
    console.log('📧 Email: admin@starwave.com');
    console.log('🔑 Password: admin123');
    
    // Test the new password
    const [users] = await connection.execute(
      'SELECT * FROM users WHERE email = ?', ['admin@starwave.com']
    );
    
    const isMatch = await bcrypt.compare(password, users[0].password);
    console.log('Password verification:', isMatch ? '✅ Valid' : '❌ Invalid');
    
    await connection.end();
    
  } catch (error) {
    console.error('Error updating admin password:', error);
  }
}

updateAdminPassword();