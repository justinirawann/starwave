const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'starwave',
  port: 3306
};

const createConnection = async () => {
  try {
    console.log('Attempting to connect with config:', {
      host: dbConfig.host,
      user: dbConfig.user,
      database: dbConfig.database,
      port: dbConfig.port
    });
    
    const connection = await mysql.createConnection(dbConfig);
    console.log('MySQL connected successfully');
    
    // Test the connection
    await connection.execute('SELECT 1');
    console.log('Database test query successful');
    
    return connection;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.error('Error code:', error.code);
    console.error('Error errno:', error.errno);
    throw error;
  }
};

module.exports = { createConnection };