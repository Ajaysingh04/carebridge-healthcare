import apiClient from './apiClient';

// Existing backend endpoints: /auth/register, /auth/login, /auth/me, /auth/logout
// Backend dependency (to be added): POST /auth/send-otp, POST /auth/verify-otp, POST /auth/refresh
export const authService = {
  sendOtp: (phone) => apiClient.post('/auth/send-otp', { phone }),
  verifyOtp: (phone, otp) => apiClient.post('/auth/verify-otp', { phone, otp }),
  sendEmailOtp: (email) => apiClient.post('/auth/send-email-otp', { email }),
  verifyEmailOtp: (email, otp) => apiClient.post('/auth/verify-email-otp', { email, otp }),
  firebaseLogin: (idToken) => apiClient.post('/auth/firebase-login', { idToken }),
  loginWithPassword: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (payload) => apiClient.post('/auth/register', payload),
  getMe: () => apiClient.get('/auth/me'),
  refreshToken: (refreshToken) => apiClient.post('/auth/refresh', { refreshToken }),
  logout: () => apiClient.post('/auth/logout'),
};

