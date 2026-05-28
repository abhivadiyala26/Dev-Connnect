import React from 'react';

export default function SkeletonLoader({ type = 'card' }) {
  if (type === 'card') {
    return (
      <div className="glass-card p-6 rounded-2xl animate-pulse">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-slate-700/50 rounded-xl"></div>
          <div className="flex-1">
            <div className="h-5 bg-slate-700/50 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-slate-700/50 rounded w-1/4"></div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-slate-700/50 rounded w-full"></div>
          <div className="h-4 bg-slate-700/50 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (type === 'message') {
    return (
      <div className="flex items-start gap-3 w-full animate-pulse">
        <div className="w-10 h-10 bg-slate-700/50 rounded-full flex-shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-4 bg-slate-700/50 rounded w-24"></div>
            <div className="h-3 bg-slate-700/50 rounded w-16"></div>
          </div>
          <div className="h-10 bg-slate-700/50 rounded-2xl rounded-tl-none w-3/4 max-w-md"></div>
        </div>
      </div>
    );
  }

  // Default simple line
  return <div className="h-4 bg-slate-700/50 rounded w-full animate-pulse"></div>;
}
