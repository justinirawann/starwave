const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createConnection } = require('./database');
require('dotenv').config();

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}
if (!fs.existsSync('uploads/songs')) {
  fs.mkdirSync('uploads/songs');
}
if (!fs.existsSync('uploads/covers')) {
  fs.mkdirSync('uploads/covers');
}

// Multer configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === 'songFile') {
      cb(null, 'uploads/songs/');
    } else if (file.fieldname === 'coverImage') {
      cb(null, 'uploads/covers/');
    }
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'songFile') {
    if (file.mimetype === 'audio/mpeg' || file.mimetype === 'audio/mp3') {
      cb(null, true);
    } else {
      cb(new Error('Only MP3 files are allowed for songs'), false);
    }
  } else if (file.fieldname === 'coverImage') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for covers'), false);
    }
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Static file serving with logging
app.use('/uploads', (req, res, next) => {
  console.log('Static file request:', req.url);
  next();
}, express.static(path.join(__dirname, 'uploads')));

// Test route for uploads
app.get('/test-upload', (req, res) => {
  res.json({ message: 'Upload route working' });
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Starwave API is running!' });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    console.log('Registration request received:', req.body);
    const { name, email, password, role, artistName } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    console.log('Attempting database connection...');
    const connection = await createConnection();
    console.log('Database connected successfully');
    
    // Check if user exists
    console.log('Checking if user exists...');
    const [existing] = await connection.execute(
      'SELECT * FROM users WHERE email = ?', [email]
    );
    
    if (existing.length > 0) {
      await connection.end();
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    console.log('Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Insert user
    console.log('Inserting user into database...');
    console.log('Data to insert:', { name, email, role: role || 'listener', artistName: artistName || null });
    
    await connection.execute(
      'INSERT INTO users (name, email, password, role, artist_name) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'listener', artistName || null]
    );
    
    await connection.end();
    console.log('User registered successfully');
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const connection = await createConnection();
    
    // Find user
    const [users] = await connection.execute(
      'SELECT * FROM users WHERE email = ?', [email]
    );
    
    if (users.length === 0) {
      await connection.end();
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const user = users[0];
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      await connection.end();
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    await connection.end();
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Middleware untuk verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// User endpoints
app.get('/api/user/recent-plays', verifyToken, async (req, res) => {
  try {
    const connection = await createConnection();
    
    const [plays] = await connection.execute(
      'SELECT rp.*, s.title, s.artist_name, s.cover_url FROM recent_plays rp JOIN songs s ON rp.song_id = s.id WHERE rp.user_id = ? ORDER BY rp.played_at DESC LIMIT 10',
      [req.user.userId]
    );
    
    await connection.end();
    res.json({ recentPlays: plays });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/user/search', verifyToken, async (req, res) => {
  try {
    const { q } = req.query;
    console.log('Search query received:', q);
    
    if (!q) {
      return res.status(400).json({ message: 'Search query required' });
    }
    
    const connection = await createConnection();
    
    // Search songs and artists
    const [songs] = await connection.execute(
      'SELECT id, title, artist_name, genre, cover_url, file_url, plays FROM songs WHERE status = "approved" AND (title LIKE ? OR artist_name LIKE ? OR genre LIKE ?) ORDER BY plays DESC LIMIT 20',
      [`%${q}%`, `%${q}%`, `%${q}%`]
    );
    
    console.log('Search results found:', songs.length);
    console.log('Songs:', songs);
    
    await connection.end();
    res.json({ songs });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/user/recommendations', verifyToken, async (req, res) => {
  try {
    const connection = await createConnection();
    
    // Get popular songs (most played)
    const [popularSongs] = await connection.execute(
      'SELECT id, title, artist_name, genre, cover_url, file_url, plays FROM songs WHERE status = "approved" ORDER BY plays DESC LIMIT 10'
    );
    
    // Get popular artists (most songs)
    const [popularArtists] = await connection.execute(
      'SELECT artist_name, COUNT(*) as song_count, MAX(cover_url) as cover_url FROM songs WHERE status = "approved" GROUP BY artist_name ORDER BY song_count DESC LIMIT 8'
    );
    
    // Get recent approved songs
    const [recentSongs] = await connection.execute(
      'SELECT id, title, artist_name, genre, cover_url, file_url, plays FROM songs WHERE status = "approved" ORDER BY approved_at DESC LIMIT 10'
    );
    
    await connection.end();
    res.json({ 
      popularSongs,
      popularArtists, 
      recentSongs
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/user/play-song', verifyToken, async (req, res) => {
  try {
    const { songId } = req.body;
    
    if (!songId) {
      return res.status(400).json({ message: 'Song ID required' });
    }
    
    const connection = await createConnection();
    
    // Check if user already played this song
    const [existing] = await connection.execute(
      'SELECT id FROM recent_plays WHERE user_id = ? AND song_id = ?',
      [req.user.userId, songId]
    );
    
    if (existing.length > 0) {
      // Update existing entry with new timestamp
      await connection.execute(
        'UPDATE recent_plays SET played_at = CURRENT_TIMESTAMP WHERE user_id = ? AND song_id = ?',
        [req.user.userId, songId]
      );
    } else {
      // Insert new entry
      await connection.execute(
        'INSERT INTO recent_plays (user_id, song_id) VALUES (?, ?)',
        [req.user.userId, songId]
      );
    }
    
    // Increment play count
    await connection.execute(
      'UPDATE songs SET plays = plays + 1 WHERE id = ?',
      [songId]
    );
    
    await connection.end();
    res.json({ message: 'Play recorded' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Artist endpoints
app.get('/api/artist/dashboard', verifyToken, async (req, res) => {
  try {
    const connection = await createConnection();
    
    // Get artist songs with status
    const [songs] = await connection.execute(
      'SELECT id, title, genre, plays, status, admin_notes, cover_url, created_at FROM songs WHERE artist_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );
    
    console.log('Artist dashboard - songs fetched:', songs);
    
    // Get real stats (only from approved songs)
    const [totalPlays] = await connection.execute(
      'SELECT SUM(plays) as total FROM songs WHERE artist_id = ? AND status = "approved"',
      [req.user.userId]
    );
    
    const [followers] = await connection.execute(
      'SELECT COUNT(*) as count FROM followers WHERE artist_id = ?',
      [req.user.userId]
    );
    
    const stats = {
      streams: totalPlays[0]?.total || 0,
      listeners: Math.floor((totalPlays[0]?.total || 0) * 0.7), // Estimate
      followers: followers[0]?.count || 0
    };
    
    await connection.end();
    console.log('Artist dashboard - response:', { songs, stats });
    res.json({ songs, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/artist/upload-song', verifyToken, upload.fields([
  { name: 'songFile', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, genre } = req.body;
    
    if (!title || !req.files?.songFile || !req.files?.coverImage) {
      return res.status(400).json({ message: 'Title, song file, and cover image are required' });
    }
    
    const connection = await createConnection();
    
    // Get artist name
    const [artist] = await connection.execute(
      'SELECT name, artist_name FROM users WHERE id = ?',
      [req.user.userId]
    );
    
    const artistName = artist[0]?.artist_name || artist[0]?.name;
    
    // Insert song with pending status
    await connection.execute(
      'INSERT INTO songs (title, artist_id, artist_name, genre, file_url, cover_url, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        title, 
        req.user.userId, 
        artistName, 
        genre || 'Unknown',
        req.files.songFile[0].filename,
        req.files.coverImage[0].filename,
        'pending'
      ]
    );
    
    await connection.end();
    res.status(201).json({ message: 'Song uploaded successfully and pending admin approval' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin endpoints
const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

app.get('/api/admin/pending-songs', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const connection = await createConnection();
    
    const [songs] = await connection.execute(
      'SELECT * FROM songs WHERE status = "pending" ORDER BY created_at ASC'
    );
    
    await connection.end();
    res.json({ songs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/admin/review-song', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { songId, action, feedback } = req.body;
    
    if (!songId || !action || !feedback) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const connection = await createConnection();
    
    const status = action === 'approve' ? 'approved' : 'rejected';
    const approvedAt = action === 'approve' ? new Date() : null;
    
    await connection.execute(
      'UPDATE songs SET status = ?, admin_notes = ?, approved_at = ? WHERE id = ?',
      [status, feedback, approvedAt, songId]
    );
    
    await connection.end();
    res.json({ message: `Song ${action}d successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/admin/all-songs', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const connection = await createConnection();
    
    const [songs] = await connection.execute(
      'SELECT * FROM songs ORDER BY created_at DESC'
    );
    
    await connection.end();
    res.json({ songs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/admin/delete-song/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const connection = await createConnection();
    
    // Get song info before deleting
    const [songs] = await connection.execute(
      'SELECT file_url, cover_url FROM songs WHERE id = ?',
      [id]
    );
    
    if (songs.length === 0) {
      await connection.end();
      return res.status(404).json({ message: 'Song not found' });
    }
    
    const song = songs[0];
    
    // Delete from recent_plays first (foreign key constraint)
    await connection.execute(
      'DELETE FROM recent_plays WHERE song_id = ?',
      [id]
    );
    
    // Delete song from database
    await connection.execute(
      'DELETE FROM songs WHERE id = ?',
      [id]
    );
    
    // Delete physical files
    const fs = require('fs');
    const path = require('path');
    
    if (song.file_url) {
      const songPath = path.join(__dirname, 'uploads', 'songs', song.file_url);
      if (fs.existsSync(songPath)) {
        fs.unlinkSync(songPath);
      }
    }
    
    if (song.cover_url) {
      const coverPath = path.join(__dirname, 'uploads', 'covers', song.cover_url);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      }
    }
    
    await connection.end();
    res.json({ message: 'Song deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Environment check:');
  console.log('- DB_HOST:', process.env.DB_HOST);
  console.log('- DB_USER:', process.env.DB_USER);
  console.log('- DB_NAME:', process.env.DB_NAME);
  console.log('- JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not set');
});