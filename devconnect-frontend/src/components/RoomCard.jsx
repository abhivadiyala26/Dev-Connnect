import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageSquare, LogOut, ArrowRight, Zap, Hash, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI } from '../services/api';
import ProfileHoverCard from './ProfileHoverCard';

export default function RoomCard({ room, onJoined, isJoined = false }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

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

  const isPrivate = room.type === 'PRIVATE';

  return (
    <div
      onClick={() => isJoined && navigate(`/room/${room.id}`)}
      className={`glass-card p-6 rounded-2xl group ${isJoined ? 'cursor-pointer hover:-translate-y-1' : ''}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
            <span className="text-xs font-semibold text-green-400 tracking-wider uppercase">Active</span>
            {isPrivate && (
              <span className="ml-2 flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                <Lock className="w-3 h-3" /> PRIVATE
              </span>
            )}
          </div>
          <h3 className="text-xl font-bold text-slate-100 group-hover:text-primary-400 transition duration-300 flex items-center gap-2">
            <Hash className="w-5 h-5 text-slate-500" />
            {room.roomName}
          </h3>
          <p className="text-slate-400 text-sm mt-2 line-clamp-2 leading-relaxed">
            {room.description || 'A collaborative discussion room for developers'}
          </p>
        </div>
      </div>

      {/* Tags (if any) */}
      {room.tags && room.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 my-4">
          {room.tags.map(tag => (
            <span key={tag} className="text-[10px] font-medium text-primary-300 bg-primary-500/10 px-2 py-1 rounded-md border border-primary-500/20">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="flex flex-wrap items-center gap-4 text-sm my-5 py-4 border-y border-slate-700/50">
        <div className="flex items-center gap-2 text-slate-300">
          <div className="p-1.5 rounded-lg bg-slate-800">
            <Users className="w-4 h-4 text-primary-400" />
          </div>
          <span className="font-semibold">{room.memberCount}</span>
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">members</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <div className="p-1.5 rounded-lg bg-slate-800">
            <MessageSquare className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-slate-500 text-xs font-medium">
            by 
            <ProfileHoverCard user={{ id: room.createdById, username: room.createdByUsername }}>
              <span className="text-slate-300 hover:text-white cursor-pointer ml-1">{room.createdByUsername}</span>
            </ProfileHoverCard>
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex gap-3">
        {isJoined ? (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); navigate(`/room/${room.id}`); }}
              className="flex-1 glass-button-primary inline-flex items-center justify-center gap-2"
            >
              Open Chat
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleLeave}
              disabled={loading}
              className="glass-button bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30"
              title="Leave room"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={handleJoin}
            disabled={loading}
            className="w-full glass-button bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 hover:border-slate-500 inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Joining...
              </>
            ) : (
              <>
                Join Room
                <Zap className="w-4 h-4 text-yellow-400" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
