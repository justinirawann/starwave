import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function ArtistDashboard() {
  const [user, setUser] = useState(null);
  const [songs, setSongs] = useState([]);
  const [stats, setStats] = useState({ streams: 0, listeners: 0, followers: 0 });
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({ title: '', genre: '' });
  const [songFile, setSongFile] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchArtistData();
  }, [navigate]);

  const fetchArtistData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/artist/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Artist data received:', data);
        setSongs(data.songs || []);
        setStats(data.stats || { streams: 0, listeners: 0, followers: 0 });
      }
    } catch (error) {
      console.error('Error fetching artist data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const img = new Image();
      img.onload = function() {
        if (this.width !== this.height) {
          alert('Gambar harus berbentuk persegi (square)!');
          e.target.value = '';
          return;
        }
        setCoverImage(file);
        setImagePreview(URL.createObjectURL(file));
      };
      img.src = URL.createObjectURL(file);
    }
  };

  const handleUploadSong = async (e) => {
    e.preventDefault();
    if (!uploadData.title || !songFile || !coverImage) {
      alert('Semua field harus diisi!');
      return;
    }
    
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', uploadData.title);
      formData.append('genre', uploadData.genre);
      formData.append('songFile', songFile);
      formData.append('coverImage', coverImage);
      
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/artist/upload-song', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      if (response.ok) {
        setShowUploadModal(false);
        setUploadData({ title: '', genre: '' });
        setSongFile(null);
        setCoverImage(null);
        setImagePreview(null);
        fetchArtistData();
        alert('Lagu berhasil diupload dan menunggu persetujuan admin!');
      }
    } catch (error) {
      console.error('Error uploading song:', error);
    } finally {
      setUploading(false);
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
          Starwave Studio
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
        <h2 className="text-3xl font-bold mb-6">🎤 Artist Studio</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 rounded-lg">
            <h3 className="text-lg font-semibold">Total Streams</h3>
            <p className="text-2xl font-bold">{loading ? '...' : stats.streams.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-6 rounded-lg">
            <h3 className="text-lg font-semibold">Monthly Listeners</h3>
            <p className="text-2xl font-bold">{loading ? '...' : stats.listeners.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 rounded-lg">
            <h3 className="text-lg font-semibold">Total Songs</h3>
            <p className="text-2xl font-bold">{loading ? '...' : songs.length}</p>
          </div>
          <div className="bg-gradient-to-r from-orange-600 to-orange-700 p-6 rounded-lg">
            <h3 className="text-lg font-semibold">Followers</h3>
            <p className="text-2xl font-bold">{loading ? '...' : stats.followers.toLocaleString()}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">🎵 Upload New Song</h3>
            <p className="text-gray-400 mb-4">Share your latest creation with the world</p>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition"
            >
              Upload Song
            </button>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">📊 Analytics</h3>
            <p className="text-gray-400 mb-4">View detailed insights about your music</p>
            <button className="px-6 py-2 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 rounded-lg font-semibold transition">
              View Analytics
            </button>
          </div>
        </div>

        {/* Your Songs */}
        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">🎶 Your Songs</h3>
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : songs.length > 0 ? (
            <div className="space-y-3">
              {songs.map((song, i) => {
                console.log('Rendering song:', song);
                return (
                <div key={i} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-4">
                    {song.cover_url ? (
                      <img 
                        src={`http://localhost:5000/uploads/covers/${song.cover_url}`}
                        alt={song.title}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                        🎵
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{song.title}</p>
                      <p className="text-gray-400 text-sm">{song.genre}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-1 rounded text-xs ${
                          song.status === 'approved' ? 'bg-green-600' :
                          song.status === 'rejected' ? 'bg-red-600' :
                          'bg-yellow-600'
                        }`}>
                          {song.status === 'approved' ? '✅ Approved' :
                           song.status === 'rejected' ? '❌ Rejected' :
                           '⏳ Pending'}
                        </span>
                      </div>
                      {song.admin_notes && (
                        <p className="text-xs text-gray-500 mt-1">Admin: {song.admin_notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {song.status === 'approved' && (
                      <span className="text-sm text-gray-400">👥 {song.plays} plays</span>
                    )}
                    {song.status === 'pending' && (
                      <span className="text-sm text-yellow-400">Waiting for review</span>
                    )}
                    {song.status === 'rejected' && (
                      <span className="text-sm text-red-400">Rejected</span>
                    )}
                  </div>
                </div>
              );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-2">Belum ada lagu yang diupload</p>
              <p className="text-sm text-gray-500">Upload lagu pertama Anda untuk memulai</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Upload New Song</h3>
            <form onSubmit={handleUploadSong} className="space-y-4">
              <input
                type="text"
                placeholder="Song Title"
                value={uploadData.title}
                onChange={(e) => setUploadData({...uploadData, title: e.target.value})}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <input
                type="text"
                placeholder="Genre (e.g. Pop, Rock, Jazz)"
                value={uploadData.genre}
                onChange={(e) => setUploadData({...uploadData, genre: e.target.value})}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              
              <div>
                <label className="block text-sm font-medium mb-2">Song File (MP3)</label>
                <input
                  type="file"
                  accept=".mp3,audio/mpeg"
                  onChange={(e) => setSongFile(e.target.files[0])}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Cover Image (Square/Persegi)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
                {imagePreview && (
                  <img src={imagePreview} alt="Preview" className="mt-2 w-20 h-20 object-cover rounded" />
                )}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg transition disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}