import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI } from '../services/api';
import Navbar from '../components/Navbar';
import RoomCard from '../components/RoomCard';

export default function RoomExplore() {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [userRooms, setUserRooms] = useState([]);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const [allRoomsData, userRoomsData] = await Promise.all([
        roomAPI.getAllRooms(),
        roomAPI.getUserRooms(),
      ]);
      setRooms(allRoomsData.data);
      setFilteredRooms(allRoomsData.data);
      setUserRooms(userRoomsData.data.map((r) => r.id));
    } catch (error) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    if (term.trim()) {
      try {
        const response = await roomAPI.searchRooms(term);
        setFilteredRooms(response.data);
      } catch (error) {
        toast.error('Search failed');
      }
    } else {
      setFilteredRooms(rooms);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-white mb-4">Explore Rooms</h1>
          <p className="text-slate-400">Discover and join developer discussion rooms</p>
        </div>

        {/* Search Bar */}
        <div className="mb-10">
          <div className="relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search rooms..."
              className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="text-center text-slate-400">Loading rooms...</div>
        ) : filteredRooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onJoined={loadRooms}
                isJoined={userRooms.includes(room.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-slate-400">No rooms found</div>
        )}
      </div>
    </div>
  );
}
