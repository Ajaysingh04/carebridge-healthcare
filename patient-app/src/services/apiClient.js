import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

let currentToken = null;

export function setAuthToken(token) {
  currentToken = token || null;
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

export function getAuthToken() {
  return currentToken;
}

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status || 0;
    const payload = error?.response?.data;
    const message =
      payload?.error?.message ||
      payload?.message ||
      (status === 0 ? 'Network unavailable. Check your connection or backend server.' : 'Request failed.');
    return Promise.reject({ status, code: payload?.error?.code || 'API_ERROR', message });
  }
);

export default apiClient;
