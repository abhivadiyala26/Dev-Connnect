import { create } from 'zustand';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import useNotificationStore from './notificationStore';

export const useWebSocketStore = create((set, get) => ({
  stompClient: null,
  isConnected: false,
  messages: {},
  typingUsers: {},
  onlineUsers: new Set(),

  connect: (token, userId) => {
    const socket = new SockJS(import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws/chat');
    const stompClient = Stomp.over(socket);

    stompClient.connect(
      { Authorization: `Bearer ${token}` },
      (frame) => {
        console.log('Connected: ' + frame);
        set({ isConnected: true, stompClient });

        // Subscribe to online status updates
        stompClient.subscribe('/topic/onlineStatus', (message) => {
          const data = JSON.parse(message.body);
          if (data.online) {
            set((state) => ({
              onlineUsers: new Set(state.onlineUsers).add(data.userId),
            }));
          } else {
            set((state) => {
              const users = new Set(state.onlineUsers);
              users.delete(data.userId);
              return { onlineUsers: users };
            });
          }
        });

        // Subscribe to personal notifications if userId is provided
        if (userId) {
          stompClient.subscribe(`/topic/notifications/${userId}`, (message) => {
            const data = JSON.parse(message.body);
            useNotificationStore.getState().addNotification(data);
          });
        }
      },
      (error) => {
        console.error('Connection error:', error);
        set({ isConnected: false });
      }
    );
  },

  disconnect: () => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      stompClient.disconnect(() => {
        set({ isConnected: false, stompClient: null });
      });
    }
  },

  sendMessage: (roomId, message) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      stompClient.send(`/app/chat.sendMessage/${roomId}`, {}, JSON.stringify(message));
    }
  },

  sendReadReceipt: (roomId, messageId, userId) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      stompClient.send(`/app/chat.read/${roomId}`, {}, JSON.stringify({ messageId, userId }));
    }
  },

  subscribeToRoom: (roomId, callback) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      return stompClient.subscribe(`/topic/messages/${roomId}`, (message) => {
        const data = JSON.parse(message.body);
        callback(data);
        
        // Update messages state
        set((state) => ({
          messages: {
            ...state.messages,
            [roomId]: [...(state.messages[roomId] || []), data],
          },
        }));
      });
    }
  },

  subscribeToTyping: (roomId, callback) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      return stompClient.subscribe(`/topic/typing/${roomId}`, (message) => {
        const data = JSON.parse(message.body);
        callback(data);
      });
    }
  },

  subscribeToUsers: (roomId, callback) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      return stompClient.subscribe(`/topic/users/${roomId}`, (message) => {
        const data = JSON.parse(message.body);
        callback(data);
      });
    }
  },

  sendTypingIndicator: (roomId, userId, username) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      stompClient.send(
        `/app/chat.typing/${roomId}`,
        {},
        JSON.stringify({ userId, username, isTyping: true })
      );
    }
  },

  notifyUserJoined: (roomId, userId, username) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      stompClient.send(
        `/app/chat.userJoined/${roomId}`,
        {},
        JSON.stringify({ userId, username, action: 'joined' })
      );
    }
  },

  notifyUserLeft: (roomId, userId, username) => {
    const { stompClient } = get();
    if (stompClient && stompClient.connected) {
      stompClient.send(
        `/app/chat.userLeft/${roomId}`,
        {},
        JSON.stringify({ userId, username, action: 'left' })
      );
    }
  },
}));
