import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function ListenerDashboard() {
  const [user, setUser] = useState(null);
  const [recentPlays, setRecentPlays] = useState([]);
  const [recommendations, setRecommendations] = useState({ popularSongs: [], popularArtists: [], recentSongs: [] });
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchRecentPlays();
    fetchRecommendations();
  }, [navigate]);

  const fetchRecentPlays = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/user/recent-plays', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRecentPlays(data.recentPlays || []);
      }
    } catch (error) {
      console.error('Error fetching recent plays:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/user/recommendations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  };

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setSearching(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/user/search?q=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.songs || []);
      }
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setSearching(false);
    }
  };

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      audioRef.current.volume = volume; // Ensure volume is set when metadata loads
    }
  };

  const handleProgressChange = (e) => {
    const newTime = (e.target.value / 100) * duration;
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = e.target.value / 100;
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const playSong = async (song) => {
    console.log('Playing song:', song);
    console.log('Setting currentSong...');
    
    // Stop current audio if playing
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    setCurrentSong(song);
    setIsPlaying(true);
    
    // Force reload and play new song
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        audioRef.current.volume = volume; // Set volume before playing
        audioRef.current.play().catch(e => console.log('Auto-play prevented'));
      }
    }, 100);
    
    console.log('currentSong set, isPlaying:', true);
    
    // Record play in recent plays
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/user/play-song', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ songId: song.id })
      });
      console.log('Play recorded:', response.ok);
    } catch (error) {
      console.error('Error recording play:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-gray-900 p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Starwave
        </h1>
        <div className="flex items-center gap-4">
          <span>Halo, {user.name}!</span>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-6">
        <h2 className="text-3xl font-bold mb-6">🎵 Discover Music</h2>
        
        {/* Search Bar */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search songs, artists, or genres..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              handleSearch(e.target.value);
            }}
            className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        {/* Search Results */}
        {searchQuery && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">🔍 Search Results</h3>
            {searching ? (
              <p className="text-gray-400">Searching...</p>
            ) : searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchResults.map((song) => (
                  <div key={song.id} className="bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition cursor-pointer" onClick={() => playSong(song)}>
                    <img 
                      src={`http://localhost:5000/uploads/covers/${song.cover_url}`}
                      alt={song.title}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    <h4 className="font-semibold">{song.title}</h4>
                    <p className="text-gray-400 text-sm">{song.artist_name}</p>
                    <p className="text-gray-500 text-xs">{song.genre} • {song.plays} plays</p>
                    <button className="mt-2 px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-sm transition">
                      ▶ Play
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">No results found</p>
            )}
          </div>
        )}
        
        {/* Popular Songs */}
        {!searchQuery && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">🔥 Popular Songs</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {recommendations.popularSongs.map((song) => (
                <div key={song.id} className="bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition cursor-pointer" onClick={() => playSong(song)}>
                  <img 
                    src={`http://localhost:5000/uploads/covers/${song.cover_url}`}
                    alt={song.title}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                  <h4 className="font-semibold">{song.title}</h4>
                  <p className="text-gray-400 text-sm">{song.artist_name}</p>
                  <p className="text-gray-500 text-xs">{song.plays} plays</p>
                  <button className="mt-2 px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-sm transition">
                    ▶ Play
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Popular Artists */}
        {!searchQuery && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">🎨 Popular Artists</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {recommendations.popularArtists.map((artist, i) => (
                <div key={i} className="bg-gray-800 p-4 rounded-lg text-center">
                  <img 
                    src={`http://localhost:5000/uploads/covers/${artist.cover_url}`}
                    alt={artist.artist_name}
                    className="w-16 h-16 object-cover rounded-full mx-auto mb-2"
                  />
                  <h4 className="font-semibold text-sm">{artist.artist_name}</h4>
                  <p className="text-gray-500 text-xs">{artist.song_count} songs</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Plays */}
        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">🕒 Recently Played</h3>
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : recentPlays.length > 0 ? (
            <div className="space-y-3">
              {recentPlays.map((play, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition cursor-pointer" onClick={() => playSong(play)}>
                  {play.cover_url ? (
                    <img 
                      src={`http://localhost:5000/uploads/covers/${play.cover_url}`}
                      alt={play.title}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      🎵
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{play.title}</p>
                    <p className="text-gray-400 text-sm">{play.artist_name}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-2">Belum ada lagu yang diputar</p>
              <p className="text-sm text-gray-500">Mulai dengarkan musik untuk melihat riwayat putar</p>
            </div>
          )}
        </div>
      </div>

      {/* Modern Music Player */}
      {currentSong && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-gray-900 via-black to-gray-900 border-t border-gray-700 p-4 z-50 backdrop-blur-lg">
          {console.log('Rendering music player for:', currentSong.title)}
          
          {/* Hidden Audio Element */}
          <audio 
            ref={audioRef}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onCanPlay={() => {
              if (audioRef.current) {
                audioRef.current.volume = volume; // Set volume when audio is ready to play
              }
            }}
            onError={(e) => console.error('Audio error:', e)}
            onLoadStart={() => console.log('Loading audio from:', `http://localhost:5000/uploads/songs/${currentSong.file_url}`)}
          >
            <source src={`http://localhost:5000/uploads/songs/${currentSong.file_url}`} type="audio/mpeg" />
          </audio>

          <div className="max-w-7xl mx-auto">
            {/* Progress Bar */}
            <div className="mb-3">
              <input
                type="range"
                min="0"
                max="100"
                value={duration ? (currentTime / duration) * 100 : 0}
                onChange={handleProgressChange}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Player Controls */}
            <div className="flex items-center justify-between">
              {/* Song Info */}
              <div className="flex items-center gap-4 flex-1">
                <img 
                  src={`http://localhost:5000/uploads/covers/${currentSong.cover_url}`}
                  alt={currentSong.title}
                  className="w-14 h-14 object-cover rounded-lg shadow-lg"
                />
                <div>
                  <h4 className="font-semibold text-white">{currentSong.title}</h4>
                  <p className="text-gray-400 text-sm">{currentSong.artist_name}</p>
                </div>
              </div>
              
              {/* Play Controls */}
              <div className="flex items-center gap-4 flex-1 justify-center">
                <button className="text-gray-400 hover:text-white transition">
                  ⏮️
                </button>
                <button 
                  onClick={togglePlayPause}
                  className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition shadow-lg"
                >
                  {isPlaying ? '⏸️' : '▶️'}
                </button>
                <button className="text-gray-400 hover:text-white transition">
                  ⏭️
                </button>
              </div>
              
              {/* Volume & Close */}
              <div className="flex items-center gap-4 flex-1 justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">🔊</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume * 100}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <button 
                  onClick={() => setCurrentSong(null)}
                  className="text-gray-400 hover:text-red-400 transition text-lg"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Custom CSS for sliders (add this to your CSS file or use styled-components)
const style = document.createElement('style');
style.textContent = `
  .slider::-webkit-slider-thumb {
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ffffff;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
  }
  
  .slider::-moz-range-thumb {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ffffff;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
  }
`;
document.head.appendChild(style);