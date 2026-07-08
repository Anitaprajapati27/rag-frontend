import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL 
  || 'http://localhost:8080';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Auto-attach token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const register = (username, password) =>
  api.post('/api/auth/register', { username, password });

export const login = (username, password) =>
  api.post('/api/auth/login', { username, password });

// Chat APIs
export const askQuestion = (question, sessionId) =>
  api.post('/api/chat/ask', { question, sessionId });

export const getChatHistory = (sessionId) =>
  api.get(`/api/chat/history/${sessionId}`);

export const getSessions = () =>
  api.get('/api/chat/sessions');

export const deleteSession = (sessionId) =>
  api.delete(`/api/chat/sessions/${sessionId}`);

// Document APIs
export const uploadPdf = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/api/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getDocuments = () =>
  api.get('/api/documents');

export const deleteDocument = (id) =>
  api.delete(`/api/documents/${id}`);