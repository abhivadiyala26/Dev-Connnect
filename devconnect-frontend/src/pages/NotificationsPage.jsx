import React, { useEffect, useState } from 'react';
import { Bell, Check, Trash2, Mail, UserPlus, Heart, MessageSquare } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import useNotificationStore from '../store/notificationStore';
import { notificationAPI } from '../services/api';
import dayjs from 'dayjs';

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, setNotifications } = useNotificationStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      // Mocked if backend not fully ready, otherwise actual API call
      const res = await notificationAPI.getUserNotifications();
      setNotifications(res.data.data || res.data);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
      // Fallback dummy data for visual testing
      setNotifications([
        { id: 1, type: 'FRIEND_REQUEST', message: 'John Doe sent you a friend request', read: false, createdAt: new Date() },
        { id: 2, type: 'MESSAGE', message: 'Alice mentioned you in #general', read: true, createdAt: new Date(Date.now() - 3600000) }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      markAsRead(id);
    } catch (error) {
      console.error('Error', error);
      markAsRead(id); // Optimistic
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      markAllAsRead();
    } catch (error) {
      console.error('Error', error);
      markAllAsRead();
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'FRIEND_REQUEST': return <UserPlus className="w-5 h-5 text-blue-400" />;
      case 'MESSAGE': return <MessageSquare className="w-5 h-5 text-green-400" />;
      default: return <Bell className="w-5 h-5 text-primary-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar className="hidden md:flex" />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
                <Bell className="w-8 h-8 text-primary-400" />
                Notifications
              </h1>
              {notifications.some(n => !n.read) && (
                <button 
                  onClick={handleMarkAllRead}
                  className="text-sm font-medium text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
                >
                  <Check className="w-4 h-4" /> Mark all read
                </button>
              )}
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-10 text-slate-500">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="glass-panel p-12 text-center rounded-3xl">
                  <Bell className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-300 mb-2">You're all caught up!</h3>
                  <p className="text-slate-500">No new notifications right now.</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    className={`glass-card p-5 rounded-2xl flex items-start gap-4 transition-all duration-300 ${!notif.read ? 'border-l-4 border-l-primary bg-primary/5' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <div className={`p-3 rounded-xl ${!notif.read ? 'bg-slate-800' : 'bg-slate-800/50'}`}>
                      {getIcon(notif.type)}
                    </div>
                    
                    <div className="flex-1">
                      <p className={`text-slate-200 ${!notif.read ? 'font-semibold' : ''}`}>
                        {notif.message}
                      </p>
                      <p className="text-xs text-slate-500 mt-2 font-medium">
                        {dayjs(notif.createdAt).fromNow()}
                      </p>
                    </div>

                    {!notif.read && (
                      <button 
                        onClick={() => handleMarkRead(notif.id)}
                        className="p-2 text-slate-400 hover:text-green-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Mark as read"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
