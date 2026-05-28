import React from 'react';

export default function OnlineIndicator({ isOnline, size = 'sm' }) {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };

  if (!isOnline) {
    return (
      <div className={`${sizeClasses[size]} bg-slate-500 rounded-full`} title="Offline"></div>
    );
  }

  return (
    <div className="relative flex items-center justify-center" title="Online">
      <div className={`${sizeClasses[size]} bg-green-500 rounded-full animate-pulse absolute opacity-75`}></div>
      <div className={`${sizeClasses[size]} bg-green-400 rounded-full relative`}></div>
    </div>
  );
}
