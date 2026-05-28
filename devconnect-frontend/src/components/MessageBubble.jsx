import React from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { FileText, Reply, Check, CheckCheck } from 'lucide-react';
import CodeBlock from './CodeBlock';
import ProfileHoverCard from './ProfileHoverCard';

dayjs.extend(relativeTime);

export default function MessageBubble({ message, isOwn, onReply }) {
  const msgType = message.type || message.messageType;
  const isCode = msgType === 'CODE';
  const isFile = msgType === 'FILE' || message.attachmentUrl;
  const isImage = msgType === 'IMAGE';

  return (
    <div className={`flex gap-3 group ${isOwn ? 'justify-end' : 'justify-start'} animate-slide-up`}>
      {!isOwn && (
        <div className="flex-shrink-0 mt-auto mb-5">
          <ProfileHoverCard user={{ id: message.userId, username: message.username, profilePicture: message.profilePicture }}>
            <div className="cursor-pointer">
              {message.profilePicture ? (
                 <img src={message.profilePicture} alt={message.username} className="w-8 h-8 rounded-full border border-slate-700/50 object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-xs font-bold border border-slate-700/50">
                  {message.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </ProfileHoverCard>
        </div>
      )}
      
      <div className={`flex flex-col max-w-[75%] md:max-w-[60%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && (
          <p className="text-xs text-slate-400 mb-1 ml-1 font-medium">{message.username}</p>
        )}

        {/* Reply Context */}
        {message.replyTo && (
          <div className={`text-xs p-2 rounded-t-xl opacity-75 max-w-full truncate mb-[-8px] pb-3 ${
            isOwn ? 'bg-primary/20 text-primary-200 mr-2' : 'bg-slate-700/50 text-slate-300 ml-2'
          }`}>
            <Reply className="w-3 h-3 inline mr-1" />
            <span className="font-semibold">{message.replyTo.username}: </span>
            {message.replyTo.content}
          </div>
        )}

        <div className="flex items-center gap-2 relative">
          {/* Action buttons show on hover */}
          {isOwn && (
             <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-full mr-2 flex gap-1">
               <button onClick={() => onReply?.(message)} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white">
                 <Reply className="w-4 h-4" />
               </button>
             </div>
          )}

          <div
            className={`px-4 py-2.5 shadow-lg border relative z-10 ${
              isOwn
                ? 'bg-primary border-primary-600 text-white rounded-2xl rounded-br-sm'
                : 'bg-slate-800/80 backdrop-blur-md border-slate-700/50 text-slate-100 rounded-2xl rounded-bl-sm'
            }`}
          >
            {isCode ? (
              <CodeBlock code={message.content} language={message.language} />
            ) : isImage ? (
              <div className="mt-1 mb-2 rounded-lg overflow-hidden border border-slate-700/50">
                <img src={message.attachmentUrl} alt="Attachment" className="max-w-full max-h-64 object-cover" />
                {message.content && <p className="mt-2 break-words">{message.content}</p>}
              </div>
            ) : isFile ? (
              <a href={message.attachmentUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl hover:bg-slate-900/80 transition-colors">
                <FileText className="w-8 h-8 text-primary-400" />
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold truncate text-slate-200">{message.fileName || 'Attachment'}</p>
                  <p className="text-xs text-slate-400">Click to view</p>
                </div>
              </a>
            ) : (
              <p className="break-words leading-relaxed whitespace-pre-wrap">{message.content}</p>
            )}
          </div>

          {/* Action buttons show on hover */}
          {!isOwn && (
             <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-full ml-2 flex gap-1">
               <button onClick={() => onReply?.(message)} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white">
                 <Reply className="w-4 h-4" />
               </button>
             </div>
          )}
        </div>

        <div className={`flex items-center gap-1 mt-1 px-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          <p className="text-[10px] text-slate-500 font-medium">
            {dayjs(message.timestamp).format('HH:mm')}
          </p>
          {isOwn && (
            <span className="text-slate-500">
              {message.readBy?.length > 0 ? (
                <CheckCheck className="w-3 h-3 text-primary-400" />
              ) : (
                <Check className="w-3 h-3" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
