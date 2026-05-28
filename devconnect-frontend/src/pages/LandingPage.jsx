import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, Users, Zap, Shield, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-primary/30">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-500/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
            Code Together, <br/>
            <span className="bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
              Build Faster.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            The ultimate real-time collaboration platform for developers. Join project rooms, share code snippets instantly, and manage tasks seamlessly in one premium workspace.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-8 py-4 bg-primary hover:bg-primary-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all flex items-center justify-center gap-2"
            >
              Get Started Free <ChevronRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-8 py-4 glass-card text-slate-200 hover:text-white rounded-xl font-bold text-lg transition-all"
            >
              Login to Account
            </button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-slate-800/30 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to ship</h2>
            <p className="text-slate-400">Powerful features designed specifically for modern engineering teams.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-3xl">
              <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20">
                <Code2 className="w-7 h-7 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">Real-time Code Sharing</h3>
              <p className="text-slate-400 leading-relaxed">Share code snippets with syntax highlighting. Discuss implementation details instantly without leaving your workflow.</p>
            </div>
            
            <div className="glass-card p-8 rounded-3xl">
              <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 border border-purple-500/20">
                <Zap className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">Project Rooms</h3>
              <p className="text-slate-400 leading-relaxed">Create dedicated rooms for projects. Organize discussions, track Kanban tasks, and manage team members effortlessly.</p>
            </div>
            
            <div className="glass-card p-8 rounded-3xl">
              <div className="w-14 h-14 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6 border border-green-500/20">
                <Shield className="w-7 h-7 text-green-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">Secure & Reliable</h3>
              <p className="text-slate-400 leading-relaxed">Enterprise-grade security with JWT authentication, encrypted socket connections, and role-based access control.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-center border-t border-slate-800">
        <p className="text-slate-500 font-medium flex items-center justify-center gap-2">
          <Code2 className="w-5 h-5 text-primary-500" />
          DevConnect &copy; 2026. Built with Spring Boot & React.
        </p>
      </footer>
    </div>
  );
}
