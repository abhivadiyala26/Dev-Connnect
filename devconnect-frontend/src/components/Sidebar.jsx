import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, User, Bell, Settings, Shield, MessageSquare, Plus } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import useNotificationStore from '../store/notificationStore';

export default function Sidebar({ className = '' }) {
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: Compass, label: 'Explore', path: '/explore' },
    { icon: Bell, label: 'Notifications', path: '/notifications', badge: unreadCount },
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push({ icon: Shield, label: 'Admin', path: '/admin' });
  }

  return (
    <aside className={`w-64 glass-panel border-y-0 border-l-0 rounded-none h-[calc(100vh-4rem)] flex flex-col ${className}`}>
      <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  isActive
                    ? 'bg-primary/20 text-primary-400 border border-primary/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between px-4 mb-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Rooms</h3>
            <button className="text-slate-400 hover:text-primary transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1">
            {/* Example room link */}
            <NavLink
              to="/room/1"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 text-sm ${
                  isActive
                    ? 'bg-slate-800 text-primary-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <MessageSquare className="w-4 h-4" />
              <span className="truncate">General Chat</span>
            </NavLink>
          </div>
        </div>
      </div>
      
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold text-slate-200 truncate">{user?.username}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
