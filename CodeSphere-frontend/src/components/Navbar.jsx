import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Home, Compass, User, Code2, Menu, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 backdrop-blur-xl sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="cursor-pointer flex items-center gap-3 group"
            onClick={() => navigate('/dashboard')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/50 transition">
              <Code2 className="text-white font-bold w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent hidden sm:block">
              DevConnect
            </h1>
          </div>

          {/* Desktop Nav Links */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={() => navigate('/dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition duration-300 ${
                  isActive('/dashboard')
                    ? 'bg-purple-600/30 text-purple-400 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="font-semibold">Dashboard</span>
              </button>
              <button
                onClick={() => navigate('/explore')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition duration-300 ${
                  isActive('/explore')
                    ? 'bg-purple-600/30 text-purple-400 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span className="font-semibold">Explore</span>
              </button>
              <button
                onClick={() => navigate('/profile')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition duration-300 ${
                  isActive('/profile')
                    ? 'bg-purple-600/30 text-purple-400 border border-purple-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <User className="w-4 h-4" />
                <span className="font-semibold">Profile</span>
              </button>
            </div>
          )}

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <div className="hidden md:flex items-center gap-2 bg-slate-700/50 px-4 py-2 rounded-lg">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-slate-200">{user?.username}</span>
              </div>
            )}

            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="hidden md:flex items-center gap-2 text-slate-300 hover:text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/10 transition duration-300 font-semibold"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            )}

            {!isAuthenticated && (
              <div className="hidden md:flex items-center gap-3">
                <button
                  onClick={() => navigate('/login')}
                  className="text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition font-semibold"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg transition font-bold shadow-lg hover:shadow-purple-500/50"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-700 transition"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2 border-t border-slate-700 pt-4">
            {isAuthenticated && (
              <>
                <button
                  onClick={() => {
                    navigate('/dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left flex items-center gap-2 px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition font-semibold"
                >
                  <Home className="w-4 h-4" />
                  Dashboard
                </button>
                <button
                  onClick={() => {
                    navigate('/explore');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left flex items-center gap-2 px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition font-semibold"
                >
                  <Compass className="w-4 h-4" />
                  Explore
                </button>
                <button
                  onClick={() => {
                    navigate('/profile');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left flex items-center gap-2 px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition font-semibold"
                >
                  <User className="w-4 h-4" />
                  Profile
                </button>
                <div className="h-px bg-slate-700 my-2"></div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left flex items-center gap-2 px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            )}

            {!isAuthenticated && (
              <>
                <button
                  onClick={() => {
                    navigate('/login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition font-semibold"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    navigate('/register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white transition font-bold"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
