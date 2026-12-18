import apiClient from './apiClient';

// Backend dependencies: POST /ai/chat, GET /ai/history
export const aiService = {
  sendMessage: (message) => apiClient.post('/ai/chat', { message }),
  getHistory: () => apiClient.get('/ai/history'),
};

