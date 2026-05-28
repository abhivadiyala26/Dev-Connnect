import React, { useState } from 'react';
import { User, Lock, Bell, Palette, Settings as SettingsIcon } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import { useAuthStore } from '../store/authStore';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [bio, setBio] = useState(user?.bio || '');
  const [githubLink, setGithubLink] = useState(user?.githubLink || '');
  const [linkedinLink, setLinkedinLink] = useState(user?.linkedinLink || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await userAPI.updateProfile(user.id, {
        bio,
        githubLink,
        linkedinLink,
        avatarUrl,
        email,
      });
      updateUser(response.data);
      toast.success('Profile settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save profile settings');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'account', label: 'Account', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar className="hidden md:flex" />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-100 mb-8 flex items-center gap-3">
              <SettingsIcon className="w-8 h-8 text-primary-400" />
              Settings
            </h1>

            <div className="flex flex-col md:flex-row gap-8">
              {/* Settings Nav */}
              <div className="w-full md:w-64 space-y-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-primary/20 text-primary-400 border border-primary/30'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Settings Content */}
              <div className="flex-1">
                <div className="glass-panel p-8 rounded-3xl">
                  {activeTab === 'profile' && (
                    <form onSubmit={handleSaveProfile}>
                      <h2 className="text-xl font-bold mb-6 text-slate-100">Profile Information</h2>
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-400 mb-2">Username</label>
                          <input type="text" className="glass-input w-full opacity-60 cursor-not-allowed" defaultValue={user?.username} disabled />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-400 mb-2">Bio</label>
                          <textarea 
                            className="glass-input w-full h-24 resize-none" 
                            value={bio} 
                            onChange={(e) => setBio(e.target.value)} 
                            placeholder="Tell us about yourself..." 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-400 mb-2">GitHub Profile</label>
                          <input 
                            type="text" 
                            className="glass-input w-full" 
                            value={githubLink} 
                            onChange={(e) => setGithubLink(e.target.value)} 
                            placeholder="https://github.com/username"
                          />
                        </div>
                        <button type="submit" disabled={loading} className="glass-button-primary">
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </form>
                  )}

                  {activeTab === 'account' && (
                    <form onSubmit={handleSaveProfile}>
                      <h2 className="text-xl font-bold mb-6 text-slate-100">Account Security</h2>
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
                          <input 
                            type="email" 
                            className="glass-input w-full" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                          />
                        </div>
                        <div className="pt-4 border-t border-slate-700/50">
                          <h3 className="text-lg font-bold mb-4 text-slate-200">Change Password</h3>
                          <div className="space-y-4">
                            <input type="password" placeholder="Current Password" className="glass-input w-full" />
                            <input type="password" placeholder="New Password" className="glass-input w-full" />
                            <input type="password" placeholder="Confirm New Password" className="glass-input w-full" />
                          </div>
                        </div>
                        <button type="submit" className="glass-button-primary">Update Security</button>
                      </div>
                    </form>
                  )}

                  {activeTab === 'appearance' && (
                    <div>
                      <h2 className="text-xl font-bold mb-6 text-slate-100">Appearance</h2>
                      <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                        <div>
                          <h4 className="font-medium text-slate-200">Theme Preference</h4>
                          <p className="text-sm text-slate-400">Toggle between Light and Dark mode</p>
                        </div>
                        <div className="scale-125">
                          <ThemeToggle />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {activeTab === 'notifications' && (
                    <div>
                      <h2 className="text-xl font-bold mb-6 text-slate-100">Notification Preferences</h2>
                      <div className="space-y-4">
                        {['Email Notifications', 'Push Notifications', 'Friend Request Alerts', 'Mention Alerts'].map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                            <span className="font-medium text-slate-200">{item}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" defaultChecked className="sr-only peer" />
                              <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
