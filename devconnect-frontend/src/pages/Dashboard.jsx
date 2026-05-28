import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, Settings, Users, TrendingUp, MessageSquare, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI, userAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import Navbar from '../components/Navbar';
import RoomCard from '../components/RoomCard';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [joinedRooms, setJoinedRooms] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDesc, setNewRoomDesc] = useState('');
  const [stats, setStats] = useState({ rooms: 0, messages: 0, members: 0 });

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const [joined, all] = await Promise.all([
        roomAPI.getUserRooms(),
        roomAPI.getAllRooms(),
      ]);
      setJoinedRooms(joined.data);
      setAllRooms(all.data);
      setStats({
        rooms: joined.data.length,
        messages: joined.data.reduce((sum, room) => sum + (room.memberCount || 0), 0),
        members: new Set(all.data.map(r => r.createdById)).size,
      });
    } catch (error) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!newRoomName.trim()) {
      toast.error('Room name is required');
      return;
    }

    try {
      const response = await roomAPI.createRoom(newRoomName, newRoomDesc);
      toast.success('Room created successfully!');
      setJoinedRooms([...joinedRooms, response.data]);
      setNewRoomName('');
      setNewRoomDesc('');
      setShowCreateModal(false);
    } catch (error) {
      toast.error('Failed to create room');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                Welcome back, {user?.username}! 👋
              </h1>
              <p className="text-lg text-slate-400">Join rooms and collaborate with developers worldwide</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-lg inline-flex items-center gap-2 transition duration-300 shadow-lg hover:shadow-purple-500/50 transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Create Room
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6 hover:border-purple-500 transition duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-semibold">Active Rooms</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.rooms}</p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <Users className="w-8 h-8 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6 hover:border-blue-500 transition duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-semibold">Total Members</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.members}</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <TrendingUp className="w-8 h-8 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6 hover:border-green-500 transition duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-semibold">Explore Rooms</p>
                <p className="text-3xl font-bold text-white mt-2">{allRooms.length}</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-lg">
                <MessageSquare className="w-8 h-8 text-green-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Your Rooms Section */}
        <section className="mb-16">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Users className="w-6 h-6 text-purple-400" />
                </div>
                Your Rooms
              </h2>
              <p className="text-slate-400 mt-2">{joinedRooms.length} active conversations</p>
            </div>
            <button
              onClick={() => navigate('/explore')}
              className="text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-2 transition"
            >
              View All <Zap className="w-4 h-4" />
            </button>
          </div>

          {joinedRooms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {joinedRooms.map((room) => (
                <RoomCard key={room.id} room={room} onJoined={loadRooms} />
              ))}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-12 text-center">
              <div className="p-4 bg-slate-700/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-400 mb-6 text-lg">You haven't joined any rooms yet</p>
              <button
                onClick={() => navigate('/explore')}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-6 rounded-lg inline-flex items-center gap-2 transition"
              >
                Explore Rooms <Zap className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>

        {/* Create Room Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-8 w-full max-w-md shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-2">Create New Room</h3>
              <p className="text-slate-400 mb-6">Start a new discussion room for your team</p>
              
              <input
                type="text"
                placeholder="Room Name"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              />
              <textarea
                placeholder="Description (optional)"
                value={newRoomDesc}
                onChange={(e) => setNewRoomDesc(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 mb-6 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent h-24 resize-none transition"
              />
              
              <div className="flex gap-3">
                <button
                  onClick={handleCreateRoom}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 rounded-lg transition shadow-lg hover:shadow-purple-500/50"
                >
                  Create Room
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
