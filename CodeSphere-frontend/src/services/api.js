import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (username, email, password, confirmPassword) =>
    api.post('/auth/register', { username, email, password, confirmPassword }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  logout: () =>
    api.post('/auth/logout'),
};

// User APIs
export const userAPI = {
  getProfile: (userId) =>
    api.get(`/users/profile/${userId}`),
  getUserByUsername: (username) =>
    api.get(`/users/username/${username}`),
  updateProfile: (userId, data) =>
    api.put(`/users/profile/${userId}`, data),
  setOnlineStatus: (userId, online) =>
    api.post(`/users/${userId}/online?online=${online}`),
};

// Room APIs
export const roomAPI = {
  getAllRooms: () =>
    api.get('/rooms'),
  getRoomById: (roomId) =>
    api.get(`/rooms/${roomId}`),
  searchRooms: (keyword) =>
    api.get(`/rooms/search?keyword=${keyword}`),
  createRoom: (roomName, description) =>
    api.post('/rooms', { roomName, description }),
  joinRoom: (roomId) =>
    api.post(`/rooms/${roomId}/join`),
  leaveRoom: (roomId) =>
    api.post(`/rooms/${roomId}/leave`),
  getUserRooms: () =>
    api.get('/rooms/user/joined'),
};

// Message APIs
export const messageAPI = {
  getChatHistory: (roomId, page = 0, size = 50) =>
    api.get(`/messages/room/${roomId}?page=${page}&size=${size}`),
  getAllMessages: (roomId) =>
    api.get(`/messages/room/${roomId}/all`),
  getMessageCount: (roomId) =>
    api.get(`/messages/room/${roomId}/count`),
  deleteMessage: (messageId) =>
    api.delete(`/messages/${messageId}`),
};

export default api;
