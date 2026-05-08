import React from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function MessageBubble({ message, isOwn }) {
  return (
    <div className={`flex gap-3 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      {!isOwn && message.profilePicture && (
        <img
          src={message.profilePicture}
          alt={message.username}
          className="w-8 h-8 rounded-full"
        />
      )}
      
      <div className={`max-w-xs ${isOwn ? 'order-2' : ''}`}>
        {!isOwn && (
          <p className="text-xs text-slate-400 mb-1 ml-1">{message.username}</p>
        )}
        <div
          className={`px-4 py-2 rounded-lg ${
            isOwn
              ? 'bg-blue-600 text-white rounded-br-none'
              : 'bg-slate-700 text-slate-100 rounded-bl-none'
          }`}
        >
          <p className="break-words">{message.content}</p>
        </div>
        <p className={`text-xs text-slate-500 mt-1 ${isOwn ? 'text-right' : 'text-left'}`}>
          {dayjs(message.timestamp).fromNow()}
        </p>
      </div>

      {isOwn && message.profilePicture && (
        <img
          src={message.profilePicture}
          alt={message.username}
          className="w-8 h-8 rounded-full"
        />
      )}
    </div>
  );
}
