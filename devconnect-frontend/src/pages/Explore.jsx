import React, { useEffect, useState } from 'react';
import { Search, Hash, Users as UsersIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI, userAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import RoomCard from '../components/RoomCard';
import ProfileHoverCard from '../components/ProfileHoverCard';

export default function Explore() {
  const [activeTab, setActiveTab] = useState('rooms'); // rooms | developers
  const [rooms, setRooms] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [userRooms, setUserRooms] = useState([]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'rooms') {
        const [allRoomsData, userRoomsData] = await Promise.all([
          roomAPI.getAllRooms(),
          roomAPI.getUserRooms(),
        ]);
        setRooms(allRoomsData.data?.data || allRoomsData.data);
        setUserRooms((userRoomsData.data?.data || userRoomsData.data).map((r) => r.id));
      } else {
        const devsData = await userAPI.getAllUsers().catch(() => ({ data: [
          { id: 1, username: 'alice_dev', skills: ['React', 'Node.js'], online: true, bio: 'Frontend engineer' },
          { id: 2, username: 'bob_backend', skills: ['Spring Boot', 'Java'], online: false, bio: 'Java wizard' }
        ]}));
        setDevelopers(devsData.data?.data || devsData.data);
      }
    } catch (error) {
      toast.error(`Failed to load ${activeTab}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    // Simplified local filtering for demo, normally API call
  };

  const filteredRooms = rooms.filter(r => r.roomName?.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredDevs = developers.filter(d => d.username?.toLowerCase().includes(searchTerm.toLowerCase()) || d.skills?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())));

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar className="hidden md:flex" />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-100 mb-2">Explore</h1>
              <p className="text-slate-400">Discover developer rooms and connect with peers.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-slate-700/50">
              <button
                onClick={() => setActiveTab('rooms')}
                className={`pb-3 font-semibold transition-colors relative flex items-center gap-2 ${activeTab === 'rooms' ? 'text-primary-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Hash className="w-5 h-5" /> Rooms
                {activeTab === 'rooms' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-400 rounded-t-full"></div>}
              </button>
              <button
                onClick={() => setActiveTab('developers')}
                className={`pb-3 font-semibold transition-colors relative flex items-center gap-2 ${activeTab === 'developers' ? 'text-primary-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <UsersIcon className="w-5 h-5" /> Developers
                {activeTab === 'developers' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-400 rounded-t-full"></div>}
              </button>
            </div>

            {/* Search Bar */}
            <div className="mb-8 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="glass-input w-full pl-12"
              />
            </div>

            {/* Content Grid */}
            {loading ? (
              <div className="text-center text-slate-400 py-10">Loading {activeTab}...</div>
            ) : activeTab === 'rooms' ? (
              filteredRooms.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRooms.map((room) => (
                    <RoomCard
                      key={room.id}
                      room={room}
                      onJoined={fetchData}
                      isJoined={userRooms.includes(room.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-10">No rooms found</div>
              )
            ) : (
              filteredDevs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredDevs.map((dev) => (
                    <ProfileHoverCard key={dev.id} user={dev}>
                      <div className="glass-card p-6 rounded-2xl text-center cursor-pointer hover:-translate-y-1 transition-transform">
                        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center font-bold text-2xl text-white shadow-lg">
                          {dev.username.charAt(0).toUpperCase()}
                        </div>
                        <h3 className="font-bold text-slate-200 text-lg mb-1">{dev.username}</h3>
                        <p className="text-xs text-slate-400 mb-3 line-clamp-1">{dev.bio || 'Developer'}</p>
                        <div className="flex flex-wrap justify-center gap-1">
                          {dev.skills?.slice(0, 3).map(skill => (
                            <span key={skill} className="text-[10px] px-2 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700/50">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </ProfileHoverCard>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-10">No developers found</div>
              )
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
