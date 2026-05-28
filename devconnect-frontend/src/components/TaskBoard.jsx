import React from 'react';
import { MoreHorizontal, Plus, Clock, MessageSquare, Paperclip } from 'lucide-react';
import dayjs from 'dayjs';

export default function TaskBoard({ tasks = [] }) {
  const columns = [
    { id: 'TODO', title: 'To Do', color: 'bg-slate-800' },
    { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-900/30 border-blue-500/30' },
    { id: 'DONE', title: 'Done', color: 'bg-green-900/30 border-green-500/30' }
  ];

  return (
    <div className="flex gap-6 overflow-x-auto custom-scrollbar pb-4 h-full">
      {columns.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id);
        return (
          <div key={col.id} className="min-w-[320px] w-[320px] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                {col.title}
                <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </h3>
              <div className="flex gap-1">
                <button className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded">
                  <Plus className="w-4 h-4" />
                </button>
                <button className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className={`flex-1 rounded-2xl p-3 border border-slate-700/50 flex flex-col gap-3 ${col.color}`}>
              {colTasks.length === 0 && (
                <div className="text-center py-8 text-sm text-slate-500 border-2 border-dashed border-slate-700/50 rounded-xl">
                  No tasks here
                </div>
              )}
              {colTasks.map(task => (
                <div key={task.id} className="glass-card p-4 rounded-xl cursor-pointer group">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex gap-2">
                      {task.priority === 'HIGH' && <span className="w-2 h-2 mt-1.5 rounded-full bg-red-400"></span>}
                      {task.priority === 'MEDIUM' && <span className="w-2 h-2 mt-1.5 rounded-full bg-yellow-400"></span>}
                      {task.priority === 'LOW' && <span className="w-2 h-2 mt-1.5 rounded-full bg-green-400"></span>}
                      <h4 className="font-semibold text-slate-200 group-hover:text-primary-400 transition-colors">{task.title}</h4>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-4">{task.description}</p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-3 text-slate-500 text-xs">
                      {task.dueDate && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{dayjs(task.dueDate).format('MMM D')}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        <span>3</span>
                      </div>
                    </div>
                    {task.assignee && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] text-white font-bold border border-slate-700">
                        {task.assignee.username?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
