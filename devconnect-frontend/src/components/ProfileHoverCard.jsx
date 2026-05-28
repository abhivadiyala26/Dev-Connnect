import React, { useState } from 'react';
import { User, Code2, MapPin, ExternalLink, UserPlus, Check } from 'lucide-react';
import OnlineIndicator from './OnlineIndicator';
import { friendshipAPI } from '../services/api';

export default function ProfileHoverCard({ user, children }) {
  const [show, setShow] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  const handleSendRequest = async (e) => {
    e.stopPropagation();
    try {
      await friendshipAPI.sendRequest(user.id);
      setRequestSent(true);
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      
      {show && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 animate-fade-in pointer-events-none">
          <div className="glass-panel p-4 rounded-2xl shadow-2xl pointer-events-auto">
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center text-white text-xl font-bold">
                  {user.username?.charAt(0).toUpperCase()}
                </div>
                <div className="absolute -bottom-1 -right-1">
                  <OnlineIndicator isOnline={user.online} size="md" />
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-slate-100 truncate flex items-center gap-2">
                  {user.username}
                </h4>
                <p className="text-xs text-slate-400 truncate flex items-center gap-1 mt-1">
                  <Code2 className="w-3 h-3" />
                  {user.skills?.slice(0, 2).join(', ') || 'Developer'}
                </p>
              </div>
            </div>

            {user.bio && (
              <p className="mt-3 text-sm text-slate-300 line-clamp-2">
                {user.bio}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2">
              <button 
                onClick={handleSendRequest}
                disabled={requestSent}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  requestSent 
                    ? 'bg-slate-700 text-green-400 cursor-not-allowed' 
                    : 'bg-primary/20 text-primary-400 hover:bg-primary/30 border border-primary/30'
                }`}
              >
                {requestSent ? (
                  <><Check className="w-4 h-4" /> Sent</>
                ) : (
                  <><UserPlus className="w-4 h-4" /> Add Friend</>
                )}
              </button>
              
              <button className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors">
                <User className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
