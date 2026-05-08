import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, Users, LogOut, MoreVertical, Zap } from 'lucide-react';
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
  const { sendMessage, subscribeToRoom, notifyUserJoined, notifyUserLeft } = useWebSocketStore();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const [typingUsers, setTypingUsers] = useState(new Set());

  useEffect(() => {
    loadRoomData();
    return () => {
      if (room) {
        notifyUserLeft(roomId, user.id, user.username);
      }
    };
  }, [roomId]);

  useEffect(() => {
    if (roomId) {
      const subscription = subscribeToRoom(roomId, (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
        scrollToBottom();
      });
      return () => subscription?.unsubscribe();
    }
  }, [roomId, subscribeToRoom]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadRoomData = async () => {
    try {
      const [roomData, messageData] = await Promise.all([
        roomAPI.getRoomById(roomId),
        messageAPI.getAllMessages(roomId),
      ]);
      setRoom(roomData.data);
      setMessages(messageData.data || []);
      notifyUserJoined(roomId, user.id, user.username);
    } catch (error) {
      toast.error('Failed to load room');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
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
      messageType: 'TEXT',
      profilePicture: user.profilePicture,
    };

    sendMessage(roomId, messageData);
    setMessageInput('');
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
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="bg-slate-800/50 backdrop-blur-xl border-t border-slate-700 px-6 py-5">
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                disabled={isSending}
                className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition disabled:opacity-50"
              />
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
