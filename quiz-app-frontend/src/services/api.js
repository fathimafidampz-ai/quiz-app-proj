// services/api.js

// services/api.js

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

console.log('🔧 API_URL configured as:', API_URL); // Should show: http://localhost:5000/api

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log('📤 Making request to:', config.baseURL + config.url);
  console.log('📤 Request data:', config.data);
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ Response received:', response.data);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error);
    console.error('❌ Error response:', error.response);
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  signup: (email, password, fullName) =>
    api.post('/auth/signup', { email, password, fullName }),
  
  login: (email, password) => {
    console.log('🔐 Login API call with:', { email, password: '***' });
    return api.post('/auth/login', { email, password });
  },
  
  logout: () =>
    api.post('/auth/logout'),
  
  getProfile: () =>
    api.get('/auth/profile'),
};

// Quiz API calls
export const quizAPI = {
  getQuestions: (subject, limit = 10) =>
    api.get(`/quiz/questions/${subject}?limit=${limit}`),
  
  submitQuiz: (subject, answers) =>
    api.post('/quiz/submit', { subject, answers }),
  
  getHistory: () =>
    api.get('/quiz/history'),
};

export default api;