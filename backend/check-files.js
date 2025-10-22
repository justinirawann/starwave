const { createConnection } = require('./database');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function checkFiles() {
  try {
    const connection = await createConnection();
    
    // Get all songs with file info
    const [songs] = await connection.execute(
      'SELECT id, title, file_url, cover_url FROM songs ORDER BY created_at DESC'
    );
    
    console.log('📋 Checking files for all songs:');
    console.log('='.repeat(50));
    
    songs.forEach(song => {
      console.log(`\nSong: ${song.title}`);
      console.log(`File URL: ${song.file_url || 'None'}`);
      console.log(`Cover URL: ${song.cover_url || 'None'}`);
      
      // Check if files exist
      if (song.file_url) {
        const songPath = path.join(__dirname, 'uploads', 'songs', song.file_url);
        const songExists = fs.existsSync(songPath);
        console.log(`Song file exists: ${songExists ? '✅' : '❌'} (${songPath})`);
      }
      
      if (song.cover_url) {
        const coverPath = path.join(__dirname, 'uploads', 'covers', song.cover_url);
        const coverExists = fs.existsSync(coverPath);
        console.log(`Cover file exists: ${coverExists ? '✅' : '❌'} (${coverPath})`);
      }
    });
    
    // Check uploads directories
    console.log('\n📁 Directory structure:');
    const uploadsDir = path.join(__dirname, 'uploads');
    const songsDir = path.join(__dirname, 'uploads', 'songs');
    const coversDir = path.join(__dirname, 'uploads', 'covers');
    
    console.log(`Uploads dir exists: ${fs.existsSync(uploadsDir) ? '✅' : '❌'}`);
    console.log(`Songs dir exists: ${fs.existsSync(songsDir) ? '✅' : '❌'}`);
    console.log(`Covers dir exists: ${fs.existsSync(coversDir) ? '✅' : '❌'}`);
    
    if (fs.existsSync(songsDir)) {
      const songFiles = fs.readdirSync(songsDir);
      console.log(`Songs in directory: ${songFiles.length}`);
      songFiles.forEach(file => console.log(`  - ${file}`));
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkFiles();