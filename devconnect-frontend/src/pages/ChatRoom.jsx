import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, Users, LogOut, MoreVertical, Zap, Code, Type, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI, messageAPI } from '../services/api';
import { useWebSocketStore } from '../store/websocketStore';
import { useAuthStore } from '../store/authStore';
import Navbar from '../components/Navbar';
import MessageBubble from '../components/MessageBubble';

export default function ChatRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { sendMessage, subscribeToRoom, subscribeToTyping, subscribeToUsers, notifyUserJoined, notifyUserLeft, isConnected } = useWebSocketStore();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const [messageType, setMessageType] = useState('TEXT');
  const [language, setLanguage] = useState('javascript');
  const [typingUsers, setTypingUsers] = useState(new Set());
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    loadRoomData();
    return () => {
      if (room) {
        notifyUserLeft(roomId, user.id, user.username);
      }
    };
  }, [roomId]);

  useEffect(() => {
    if (roomId && isConnected) {
      const subscription = subscribeToRoom(roomId, (newMessage) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMessage.id)) return prev;
          return [...prev, newMessage];
        });
        scrollToBottom();
      });
      return () => subscription?.unsubscribe();
    }
  }, [roomId, subscribeToRoom, isConnected]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUsers]);

  useEffect(() => {
    if (roomId && isConnected) {
      const typingSub = subscribeToTyping(roomId, (data) => {
        if (data.userId !== user.id) {
          setTypingUsers((prev) => {
            const next = new Set(prev);
            if (data.isTyping) next.add(data.username);
            else next.delete(data.username);
            return next;
          });
        }
      });
      return () => typingSub?.unsubscribe();
    }
  }, [roomId, user.id, isConnected, subscribeToTyping]);

  useEffect(() => {
    if (roomId && isConnected) {
      const userSub = subscribeToUsers(roomId, (data) => {
        setRoom((prev) => {
          if (!prev) return prev;
          let newCount = prev.memberCount;
          if (data.action === 'joined') {
            newCount = prev.memberCount + 1;
          } else if (data.action === 'left') {
            newCount = Math.max(0, prev.memberCount - 1);
          }
          return { ...prev, memberCount: newCount };
        });
      });
      return () => userSub?.unsubscribe();
    }
  }, [roomId, isConnected, subscribeToUsers]);

  useEffect(() => {
    if (roomId && isConnected && room) {
      notifyUserJoined(roomId, user.id, user.username);
    }
  }, [roomId, isConnected, room, user.id, user.username, notifyUserJoined]);

  const loadRoomData = async () => {
    try {
      const [roomData, messageData] = await Promise.all([
        roomAPI.getRoomById(roomId),
        messageAPI.getAllMessages(roomId),
      ]);
      setRoom(roomData.data);
      setMessages(messageData.data || []);
    } catch (error) {
      toast.error('Failed to load room');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleTyping = (e) => {
    setMessageInput(e.target.value);
    
    // Send typing indicator
    const { sendTypingIndicator } = useWebSocketStore.getState();
    sendTypingIndicator(roomId, user.id, user.username);
    
    // Clear timeout if it exists
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    // Set timeout to clear typing indicator after 2s of no typing
    typingTimeoutRef.current = setTimeout(() => {
      useWebSocketStore.getState().stompClient.send(
        `/app/chat.typing/${roomId}`,
        {},
        JSON.stringify({ userId: user.id, username: user.username, isTyping: false })
      );
    }, 2000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || isSending) return;

    setIsSending(true);
    const messageData = {
      userId: user.id,
      username: user.username,
      roomId: parseInt(roomId),
      content: messageInput,
      messageType: messageType,
      language: messageType === 'CODE' ? language : null,
      profilePicture: user.profilePicture,
    };

    sendMessage(roomId, messageData);
    setMessageInput('');
    // Clear typing status immediately
    useWebSocketStore.getState().stompClient.send(
      `/app/chat.typing/${roomId}`,
      {},
      JSON.stringify({ userId: user.id, username: user.username, isTyping: false })
    );
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    setTimeout(() => setIsSending(false), 500);
  };

  const handleLeaveRoom = async () => {
    try {
      notifyUserLeft(roomId, user.id, user.username);
      await roomAPI.leaveRoom(roomId);
      toast.success('Left room');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to leave room');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col">
      <Navbar />

      {/* Chat Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Chat */}
        <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-900 to-slate-950">
          {/* Header */}
          <div className="bg-slate-800/50 backdrop-blur-xl border-b border-slate-700 px-6 py-5 flex justify-between items-center sticky top-0 z-10 shadow-lg">
            <div className="flex items-center gap-4 min-w-0">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-slate-400 hover:text-white transition p-2 rounded-lg hover:bg-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-white truncate">
                  # {room?.roomName}
                </h1>
                <p className="text-xs text-slate-400 truncate">{room?.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="flex items-center gap-2 bg-slate-700/50 px-3 py-1 rounded-full">
                <Users className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-semibold text-slate-200">{room?.memberCount}</span>
              </div>
              <button
                onClick={handleLeaveRoom}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-lg transition"
                title="Leave room"
              >
                <LogOut className="w-5 h-5" />
              </button>
              <button className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-700 transition">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="p-4 bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-full mb-4">
                  <Zap className="w-8 h-8 text-purple-400" />
                </div>
                <p className="text-slate-400 text-lg">No messages yet</p>
                <p className="text-slate-500 text-sm">Be the first to start the conversation!</p>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} isOwn={msg.userId === user.id} />
                ))}
              </>
            )}
            
            {/* Typing Indicator */}
            {typingUsers.size > 0 && (
              <div className="flex items-center gap-3 text-slate-400 text-sm animate-fade-in px-2">
                <div className="flex gap-1 bg-slate-800/50 p-3 rounded-2xl rounded-bl-sm border border-slate-700/50 w-fit">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
                <span className="italic">
                  {Array.from(typingUsers).join(', ')} {typingUsers.size === 1 ? 'is' : 'are'} typing...
                </span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="bg-slate-800/50 backdrop-blur-xl border-t border-slate-700 px-4 py-4 md:px-6 md:py-5">
            {/* Toolbar */}
            <div className="flex items-center gap-2 mb-3 px-1">
              <button
                type="button"
                onClick={() => setMessageType('TEXT')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  messageType === 'TEXT' ? 'bg-primary/20 text-primary-400 border border-primary/30' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                Text
              </button>
              <button
                type="button"
                onClick={() => setMessageType('CODE')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  messageType === 'CODE' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                Code Snippet
              </button>
              
              {messageType === 'CODE' && (
                <div className="ml-auto flex items-center gap-2 bg-slate-900/50 border border-slate-700/50 rounded-lg px-3 py-1.5">
                  <span className="text-xs text-slate-400 font-medium">Language:</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-transparent text-xs text-white focus:outline-none cursor-pointer font-mono"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="json">JSON</option>
                    <option value="sql">SQL</option>
                    <option value="bash">Bash</option>
                  </select>
                </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-3 items-end">
              {messageType === 'TEXT' ? (
                <input
                  type="text"
                  value={messageInput}
                  onChange={handleTyping}
                  placeholder="Type a message..."
                  disabled={isSending}
                  className="flex-1 px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition disabled:opacity-50"
                />
              ) : (
                <textarea
                  value={messageInput}
                  onChange={handleTyping}
                  placeholder="Paste your code here..."
                  disabled={isSending}
                  rows={4}
                  className="flex-1 px-4 py-3 bg-slate-900/80 border border-purple-500/30 rounded-xl text-white font-mono text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition disabled:opacity-50 custom-scrollbar resize-y"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      handleSendMessage(e);
                    }
                  }}
                />
              )}
              <button
                type="submit"
                disabled={!messageInput.trim() || isSending}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-slate-600 disabled:to-slate-700 text-white px-6 py-3 rounded-lg transition inline-flex items-center gap-2 font-bold shadow-lg hover:shadow-purple-500/50"
              >
                {isSending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
