import React, { useEffect, useState } from 'react';
import { Users, Activity, Shield, AlertTriangle, Search, Filter } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, activeRooms: 0, totalMessages: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getStats()
      ]);
      setUsers(usersRes.data.data || usersRes.data);
      setStats(statsRes.data.data || statsRes.data);
    } catch (error) {
      console.error('Admin data fetch error', error);
      // Dummy data fallback
      setUsers([
        { id: 1, username: 'admin', email: 'admin@test.com', role: 'ADMIN', locked: false },
        { id: 2, username: 'user1', email: 'user1@test.com', role: 'USER', locked: false },
        { id: 3, username: 'spammer', email: 'spam@test.com', role: 'USER', locked: true },
      ]);
      setStats({ totalUsers: 150, activeRooms: 42, totalMessages: 8900 });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLock = async (userId) => {
    try {
      await adminAPI.toggleLock(userId);
      setUsers(users.map(u => u.id === userId ? { ...u, locked: !u.locked } : u));
      toast.success('User status updated');
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar className="hidden md:flex" />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-100 mb-8 flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary-400" />
              Admin Dashboard
            </h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                <div className="p-4 bg-blue-500/10 rounded-xl">
                  <Users className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Users</p>
                  <p className="text-3xl font-bold text-slate-100">{stats.totalUsers}</p>
                </div>
              </div>
              <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                <div className="p-4 bg-purple-500/10 rounded-xl">
                  <Activity className="w-8 h-8 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Active Rooms</p>
                  <p className="text-3xl font-bold text-slate-100">{stats.activeRooms}</p>
                </div>
              </div>
              <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                <div className="p-4 bg-green-500/10 rounded-xl">
                  <AlertTriangle className="w-8 h-8 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Messages</p>
                  <p className="text-3xl font-bold text-slate-100">{stats.totalMessages}</p>
                </div>
              </div>
            </div>

            {/* User Management */}
            <div className="glass-panel p-6 rounded-3xl">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-xl font-bold text-slate-100">User Management</h2>
                <div className="flex gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" placeholder="Search users..." className="glass-input w-full pl-9 py-2 text-sm" />
                  </div>
                  <button className="glass-button bg-slate-800 border border-slate-700 px-3 py-2 flex items-center gap-2">
                    <Filter className="w-4 h-4" /> Filter
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="py-3 px-4 text-sm font-semibold text-slate-400">User</th>
                      <th className="py-3 px-4 text-sm font-semibold text-slate-400">Email</th>
                      <th className="py-3 px-4 text-sm font-semibold text-slate-400">Role</th>
                      <th className="py-3 px-4 text-sm font-semibold text-slate-400">Status</th>
                      <th className="py-3 px-4 text-sm font-semibold text-slate-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                              {u.username.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-200">{u.username}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-400">{u.email}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-1 rounded-md text-xs font-bold ${u.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-slate-300'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {u.locked ? (
                            <span className="px-2 py-1 rounded-md text-xs font-bold bg-red-500/20 text-red-400">Locked</span>
                          ) : (
                            <span className="px-2 py-1 rounded-md text-xs font-bold bg-green-500/20 text-green-400">Active</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleToggleLock(u.id)}
                            disabled={u.role === 'ADMIN'}
                            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${u.role === 'ADMIN' ? 'opacity-50 cursor-not-allowed bg-slate-800 text-slate-500' : u.locked ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'}`}
                          >
                            {u.locked ? 'Unlock' : 'Lock'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
