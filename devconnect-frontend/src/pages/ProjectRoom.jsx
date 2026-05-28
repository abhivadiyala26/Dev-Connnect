import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { KanbanSquare, Users, Settings, Plus, Github } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import TaskBoard from '../components/TaskBoard';
import { projectAPI, taskAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProjectRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('board');

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const fetchProjectData = async () => {
    try {
      // Mocked
      const [projRes, tasksRes] = await Promise.all([
        projectAPI.getProject(id).catch(() => ({ data: { id, name: 'Frontend Refactor', description: 'Refactoring to glassmorphism', techStack: ['React', 'Tailwind'], members: [{id:1, username:'admin'}] } })),
        taskAPI.getProjectTasks(id).catch(() => ({ data: [
          { id: 1, title: 'Update Navbar', description: 'Add notifications', status: 'DONE', priority: 'MEDIUM' },
          { id: 2, title: 'Build TaskBoard', description: 'Kanban view for tasks', status: 'IN_PROGRESS', priority: 'HIGH', assignee: {username: 'admin'} },
          { id: 3, title: 'Fix WebSocket bugs', description: 'Reconnect issues', status: 'TODO', priority: 'HIGH' }
        ] }))
      ]);
      setProject(projRes.data.data || projRes.data);
      setTasks(tasksRes.data.data || tasksRes.data);
    } catch (error) {
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar className="hidden md:flex" />
        
        <main className="flex-1 overflow-hidden flex flex-col">
          {/* Project Header */}
          <div className="bg-slate-800/50 border-b border-slate-700/50 p-6 flex-shrink-0">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-100">{project?.name}</h1>
                <p className="text-sm text-slate-400 mt-1">{project?.description}</p>
                <div className="flex gap-2 mt-3">
                  {project?.techStack?.map(tech => (
                    <span key={tech} className="px-2 py-0.5 bg-slate-700 rounded text-xs text-slate-300 font-medium">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3">
                <button className="glass-button bg-slate-800 hover:bg-slate-700 flex items-center gap-2">
                  <Github className="w-4 h-4" /> Repository
                </button>
                <button className="glass-button-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> New Task
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="max-w-7xl mx-auto mt-6 flex gap-6 border-b border-slate-700/50">
              <button 
                onClick={() => setActiveTab('board')}
                className={`pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'board' ? 'text-primary-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <span className="flex items-center gap-2"><KanbanSquare className="w-4 h-4" /> Task Board</span>
                {activeTab === 'board' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-400 rounded-t-full"></div>}
              </button>
              <button 
                onClick={() => setActiveTab('team')}
                className={`pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'team' ? 'text-primary-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <span className="flex items-center gap-2"><Users className="w-4 h-4" /> Team ({project?.members?.length || 0})</span>
                {activeTab === 'team' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-400 rounded-t-full"></div>}
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'settings' ? 'text-primary-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <span className="flex items-center gap-2"><Settings className="w-4 h-4" /> Settings</span>
                {activeTab === 'settings' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-400 rounded-t-full"></div>}
              </button>
            </div>
          </div>

          {/* Project Content */}
          <div className="flex-1 overflow-hidden p-6 max-w-7xl mx-auto w-full">
            {activeTab === 'board' && <TaskBoard tasks={tasks} />}
            {activeTab === 'team' && (
              <div className="grid md:grid-cols-3 gap-6">
                {project?.members?.map(member => (
                  <div key={member.id} className="glass-card p-4 rounded-xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-white">
                      {member.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200">{member.username}</h4>
                      <p className="text-xs text-slate-400">Project Member</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="glass-panel p-6 rounded-2xl max-w-2xl">
                <h3 className="text-lg font-bold mb-4">Project Settings</h3>
                <p className="text-slate-400 text-sm mb-6">Manage your project configuration here.</p>
                {/* Settings form would go here */}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
