import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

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

// Handle errors and refresh token
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function(resolve, reject) {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const newToken = res.data.token;
        
        localStorage.setItem('token', newToken);
        if (res.data.refreshToken) {
          localStorage.setItem('refreshToken', res.data.refreshToken);
        }

        api.defaults.headers.common['Authorization'] = 'Bearer ' + newToken;
        originalRequest.headers['Authorization'] = 'Bearer ' + newToken;

        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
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
  verifyEmail: (token) =>
    api.post('/auth/verify-email', { token }),
  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) =>
    api.post('/auth/reset-password', { token, newPassword }),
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
  searchBySkills: (skills) =>
    api.get(`/users/search?skills=${skills}`),
  getOnlineUsers: () =>
    api.get('/users/online'),
  getAllUsers: () =>
    api.get('/users'),
};

// Room APIs
export const roomAPI = {
  getAllRooms: () =>
    api.get('/rooms'),
  getRoomById: (roomId) =>
    api.get(`/rooms/${roomId}`),
  searchRooms: (keyword) =>
    api.get(`/rooms/search?keyword=${keyword}`),
  createRoom: (roomName, description, type, maxMembers, tags) =>
    api.post('/rooms', { roomName, description, type, maxMembers, tags }),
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

// Notification APIs
export const notificationAPI = {
  getUserNotifications: () =>
    api.get('/notifications'),
  markAsRead: (id) =>
    api.put(`/notifications/${id}/read`),
  markAllAsRead: () =>
    api.put('/notifications/read-all'),
};

// Friendship APIs
export const friendshipAPI = {
  sendRequest: (userId) =>
    api.post(`/friends/request/${userId}`),
  acceptRequest: (id) =>
    api.put(`/friends/accept/${id}`),
  rejectRequest: (id) =>
    api.put(`/friends/reject/${id}`),
  blockUser: (userId) =>
    api.post(`/friends/block/${userId}`),
  getFriends: () =>
    api.get('/friends'),
  getPendingRequests: () =>
    api.get('/friends/pending'),
};

// Project APIs
export const projectAPI = {
  createProject: (data) =>
    api.post('/projects', data),
  getProject: (id) =>
    api.get(`/projects/${id}`),
  getUserProjects: () =>
    api.get('/projects/user'),
  addMember: (projectId, userId) =>
    api.post(`/projects/${projectId}/members/${userId}`),
  removeMember: (projectId, userId) =>
    api.delete(`/projects/${projectId}/members/${userId}`),
};

// Task APIs
export const taskAPI = {
  createTask: (projectId, data) =>
    api.post(`/tasks/project/${projectId}`, data),
  getProjectTasks: (projectId) =>
    api.get(`/tasks/project/${projectId}`),
  updateTaskStatus: (taskId, status) =>
    api.put(`/tasks/${taskId}/status`, { status }),
  deleteTask: (taskId) =>
    api.delete(`/tasks/${taskId}`),
};

// Admin APIs
export const adminAPI = {
  getAllUsers: () =>
    api.get('/admin/users'),
  changeRole: (userId, role) =>
    api.put(`/admin/users/${userId}/role`, { role }),
  toggleLock: (userId) =>
    api.put(`/admin/users/${userId}/lock`),
  getStats: () =>
    api.get('/admin/stats'),
};

// File APIs
export const fileAPI = {
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default api;
