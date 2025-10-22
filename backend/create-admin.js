const bcrypt = require('bcryptjs');
const { createConnection } = require('./database');
require('dotenv').config();

async function createAdmin() {
  try {
    const password = 'admin123'; // Password admin
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const connection = await createConnection();
    
    // Check if admin already exists
    const [existing] = await connection.execute(
      'SELECT * FROM users WHERE email = ?', ['admin@starwave.com']
    );
    
    if (existing.length > 0) {
      console.log('Admin already exists!');
      await connection.end();
      return;
    }
    
    // Insert admin user
    await connection.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin Starwave', 'admin@starwave.com', hashedPassword, 'admin']
    );
    
    await connection.end();
    console.log('✅ Admin created successfully!');
    console.log('📧 Email: admin@starwave.com');
    console.log('🔑 Password: admin123');
    
  } catch (error) {
    console.error('Error creating admin:', error);
  }
}

createAdmin();