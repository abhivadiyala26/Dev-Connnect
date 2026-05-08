import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageSquare, LogOut, ArrowRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI } from '../services/api';

export default function RoomCard({ room, onJoined, isJoined = false }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleJoin = async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      await roomAPI.joinRoom(room.id);
      toast.success('Room joined successfully!');
      onJoined?.();
    } catch (error) {
      toast.error('Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      await roomAPI.leaveRoom(room.id);
      toast.success('Left room');
      onJoined?.();
    } catch (error) {
      toast.error('Failed to leave room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={() => isJoined && navigate(`/room/${room.id}`)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6 transition duration-300 group ${isJoined ? 'cursor-pointer hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/20 transform hover:scale-105' : 'hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20'}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs font-semibold text-green-400">Active</span>
          </div>
          <h3 className={`text-lg font-bold group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-blue-400 group-hover:bg-clip-text transition duration-300`}>
            # {room.roomName}
          </h3>
          <p className="text-slate-400 text-sm mt-2 line-clamp-2 leading-relaxed">
            {room.description || 'A collaborative discussion room for developers'}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap items-center gap-4 text-sm mb-6 py-4 border-t border-b border-slate-700">
        <div className="flex items-center gap-2 text-slate-300 bg-slate-800/50 px-3 py-1 rounded-full">
          <Users className="w-4 h-4 text-purple-400" />
          <span className="font-semibold">{room.memberCount}</span>
          <span className="text-slate-400">members</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300 bg-slate-800/50 px-3 py-1 rounded-full">
          <MessageSquare className="w-4 h-4 text-blue-400" />
          <span className="text-slate-400">by {room.createdByUsername}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex gap-3">
        {isJoined ? (
          <>
            <button
              onClick={() => navigate(`/room/${room.id}`)}
              className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-2 rounded-lg transition duration-300 inline-flex items-center justify-center gap-2"
            >
              Open Chat
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleLeave}
              disabled={loading}
              className="bg-red-600/20 hover:bg-red-600/30 text-red-400 px-4 py-2 rounded-lg transition duration-300 border border-red-500/30"
              title="Leave room"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={handleJoin}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold py-2 rounded-lg transition duration-300 inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Joining...
              </>
            ) : (
              <>
                Join Room
                <Zap className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
