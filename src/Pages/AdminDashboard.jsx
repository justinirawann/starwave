import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [pendingSongs, setPendingSongs] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [selectedSong, setSelectedSong] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userData);
    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
    setUser(user);
    fetchPendingSongs();
    fetchAllSongs();
  }, [navigate]);

  const fetchPendingSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/pending-songs', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setPendingSongs(data.songs || []);
      }
    } catch (error) {
      console.error('Error fetching pending songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/all-songs', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAllSongs(data.songs || []);
      }
    } catch (error) {
      console.error('Error fetching all songs:', error);
    }
  };

  const deleteSong = async (songId) => {
    if (!confirm('Are you sure you want to delete this song? This action cannot be undone.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/delete-song/${songId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchAllSongs();
        fetchPendingSongs();
        alert('Song deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting song:', error);
    }
  };

  const handleSongAction = async (songId, action) => {
    if (!feedback.trim()) {
      alert('Feedback harus diisi!');
      return;
    }

    setProcessing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/review-song', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          songId,
          action,
          feedback
        })
      });
      
      if (response.ok) {
        setSelectedSong(null);
        setFeedback('');
        fetchPendingSongs();
        fetchAllSongs();
        alert(`Lagu berhasil ${action === 'approve' ? 'disetujui' : 'ditolak'}!`);
      }
    } catch (error) {
      console.error('Error processing song:', error);
    } finally {
      setProcessing(false);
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
        <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
          Starwave Admin
        </h1>
        <div className="flex items-center gap-4">
          <span>Admin: {user.name}</span>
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
        <h2 className="text-3xl font-bold mb-6">🎵 Admin Panel</h2>
        
        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'pending'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Pending Songs ({pendingSongs.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            All Songs ({allSongs.length})
          </button>
        </div>
        
        {/* Pending Songs Tab */}
        {activeTab === 'pending' && (
          <div>
            {loading ? (
              <p className="text-gray-400">Loading...</p>
            ) : pendingSongs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingSongs.map((song) => (
                  <div key={song.id} className="bg-gray-800 p-6 rounded-lg">
                    <img 
                      src={`http://localhost:5000/uploads/covers/${song.cover_url}`}
                      alt={song.title}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                    <h3 className="text-xl font-semibold mb-2">{song.title}</h3>
                    <p className="text-gray-400 mb-2">Artist: {song.artist_name}</p>
                    <p className="text-gray-400 mb-4">Genre: {song.genre}</p>
                    
                    <audio controls className="w-full mb-4">
                      <source src={`http://localhost:5000/uploads/songs/${song.file_url}`} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                    
                    <button 
                      onClick={() => setSelectedSong(song)}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                    >
                      Review Song
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-2">Tidak ada lagu yang menunggu review</p>
                <p className="text-sm text-gray-500">Semua lagu sudah diproses</p>
              </div>
            )}
          </div>
        )}
        
        {/* All Songs Tab */}
        {activeTab === 'all' && (
          <div>
            {loading ? (
              <p className="text-gray-400">Loading...</p>
            ) : allSongs.length > 0 ? (
              <div className="space-y-4">
                {allSongs.map((song) => (
                  <div key={song.id} className="bg-gray-800 p-4 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img 
                        src={`http://localhost:5000/uploads/covers/${song.cover_url}`}
                        alt={song.title}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div>
                        <h4 className="font-semibold">{song.title}</h4>
                        <p className="text-gray-400 text-sm">{song.artist_name}</p>
                        <p className="text-gray-500 text-xs">{song.genre} • {song.plays} plays</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        song.status === 'approved' ? 'bg-green-600' :
                        song.status === 'rejected' ? 'bg-red-600' :
                        'bg-yellow-600'
                      }`}>
                        {song.status}
                      </span>
                      
                      <button 
                        onClick={() => deleteSong(song.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-2">Tidak ada lagu</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedSong && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Review: {selectedSong.title}</h3>
            <p className="text-gray-400 mb-4">by {selectedSong.artist_name}</p>
            
            <textarea
              placeholder="Berikan feedback untuk artist..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
              rows="4"
              required
            />
            
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedSong(null)}
                className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSongAction(selectedSong.id, 'reject')}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition disabled:opacity-50"
              >
                {processing ? 'Processing...' : 'Reject'}
              </button>
              <button
                onClick={() => handleSongAction(selectedSong.id, 'approve')}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition disabled:opacity-50"
              >
                {processing ? 'Processing...' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}