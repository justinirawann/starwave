const { createConnection } = require('./database');
require('dotenv').config();

async function checkSongs() {
  try {
    const connection = await createConnection();
    
    // Get all songs with their status
    const [songs] = await connection.execute(
      'SELECT id, title, artist_id, artist_name, status, admin_notes, cover_url, created_at FROM songs ORDER BY created_at DESC'
    );
    
    console.log('📋 All songs in database:');
    console.log('='.repeat(50));
    
    if (songs.length === 0) {
      console.log('No songs found');
    } else {
      songs.forEach(song => {
        console.log(`ID: ${song.id}`);
        console.log(`Title: ${song.title}`);
        console.log(`Artist ID: ${song.artist_id}`);
        console.log(`Artist: ${song.artist_name}`);
        console.log(`Status: ${song.status}`);
        console.log(`Cover URL: ${song.cover_url || 'None'}`);
        console.log(`Admin Notes: ${song.admin_notes || 'None'}`);
        console.log(`Created: ${song.created_at}`);
        console.log('-'.repeat(30));
      });
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkSongs();