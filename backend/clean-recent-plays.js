const { createConnection } = require('./database');
require('dotenv').config();

async function cleanRecentPlays() {
  try {
    const connection = await createConnection();
    
    console.log('🧹 Cleaning duplicate recent plays...');
    
    // Delete all recent plays first
    await connection.execute('DELETE FROM recent_plays');
    console.log('✅ All recent plays cleared');
    
    // Reset auto increment
    await connection.execute('ALTER TABLE recent_plays AUTO_INCREMENT = 1');
    console.log('✅ Auto increment reset');
    
    await connection.end();
    console.log('🎉 Recent plays cleaned successfully!');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

cleanRecentPlays();