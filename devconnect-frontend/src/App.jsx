import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ChatRoom from './pages/ChatRoom';
import Profile from './pages/Profile';
import Explore from './pages/Explore';
import NotificationsPage from './pages/NotificationsPage';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import ProjectRoom from './pages/ProjectRoom';
import { useAuthStore } from './store/authStore';
import { useWebSocketStore } from './store/websocketStore';

function App() {
  const { isAuthenticated, user, token, initialize } = useAuthStore();
  const { connect } = useWebSocketStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isAuthenticated && token) {
      connect(token, user?.id);
    }
  }, [isAuthenticated, token, user, connect]);

  return (
    <Router>
      <Toaster position="top-right" toastOptions={{
        className: '!bg-slate-800 !text-slate-100 !border !border-slate-700/50 !rounded-xl !shadow-xl'
      }} />
      <Routes>
        <Route path="/" element={!isAuthenticated ? <LandingPage /> : <Navigate to="/dashboard" />} />
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/room/:roomId" element={isAuthenticated ? <ChatRoom /> : <Navigate to="/login" />} />
        <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
        <Route path="/explore" element={isAuthenticated ? <Explore /> : <Navigate to="/login" />} />
        <Route path="/notifications" element={isAuthenticated ? <NotificationsPage /> : <Navigate to="/login" />} />
        <Route path="/settings" element={isAuthenticated ? <Settings /> : <Navigate to="/login" />} />
        <Route path="/project/:id" element={isAuthenticated ? <ProjectRoom /> : <Navigate to="/login" />} />
        
        {/* Admin Route */}
        <Route path="/admin" element={
          isAuthenticated && user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/dashboard" />
        } />
        
        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
