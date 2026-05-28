import React from 'react';

const COMMON_EMOJIS = ['😀', '😂', '🥰', '😎', '👍', '🔥', '🎉', '🚀', '💻', '☕', '🙌', '💯'];

export default function EmojiPicker({ onSelect, onClose }) {
  return (
    <div className="absolute bottom-full right-0 mb-2 p-2 glass-panel rounded-2xl shadow-xl z-50 w-64 animate-fade-in">
      <div className="flex justify-between items-center px-2 mb-2">
        <span className="text-xs font-semibold text-slate-400">Quick Reactions</span>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-300">×</button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {COMMON_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => onSelect(emoji)}
            className="text-2xl hover:bg-slate-700 p-2 rounded-xl transition-transform hover:scale-110 active:scale-95"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
