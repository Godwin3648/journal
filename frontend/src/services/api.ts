import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiry / unauth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // If we are not on the login/register paths, redirect to login
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register' && currentPath !== '/forgot-password') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Service Endpoints
export const authService = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

// Trades Service Endpoints
export const tradeService = {
  createTrade: (formData: FormData) => {
    return api.post('/trades', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getTrades: (params: any) => api.get('/trades', { params }),
  getTradeById: (id: string) => api.get(`/trades/${id}`),
  updateTrade: (id: string, formData: FormData) => {
    return api.put(`/trades/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  deleteTrade: (id: string) => api.delete(`/trades/${id}`),
};

// Goals Service Endpoints
export const goalService = {
  createGoal: (data: { targetTrades: number; mode: 'backtesting' | 'live' }) => api.post('/goals', data),
  getActiveGoal: (mode: 'backtesting' | 'live') => api.get('/goals/active', { params: { mode } }),
};

// Analytics Service Endpoints
export const analyticsService = {
  getDashboardMetrics: (mode: 'backtesting' | 'live') => api.get('/analytics/dashboard', { params: { mode } }),
  getAdvancedAnalytics: (mode: 'backtesting' | 'live') => api.get('/analytics/advanced', { params: { mode } }),
};

export default api;
