import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://carebridge-healthcare-2aw5.onrender.com/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

let currentToken = null;
let tokenHandlers = {
  getRefreshToken: () => null,
  onTokensUpdated: async () => {},
  onSessionExpired: async () => {},
};
let refreshPromise = null;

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

export function setTokenHandlers(handlers) {
  tokenHandlers = { ...tokenHandlers, ...handlers };
}

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status || 0;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !String(originalRequest.url || '').includes('/auth/refresh') &&
      !String(originalRequest.url || '').includes('/auth/verify-otp')
    ) {
      const refreshToken = tokenHandlers.getRefreshToken?.();
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 8000 })
              .then((res) => res.data?.data)
              .finally(() => {
                refreshPromise = null;
              });
          }
          const tokens = await refreshPromise;
          if (tokens?.token) {
            setAuthToken(tokens.token);
            await tokenHandlers.onTokensUpdated?.(tokens);
            originalRequest.headers = {
              ...(originalRequest.headers || {}),
              Authorization: `Bearer ${tokens.token}`,
            };
            return apiClient(originalRequest);
          }
        } catch {
          await tokenHandlers.onSessionExpired?.();
        }
      }
    }

    const payload = error?.response?.data;
    const message =
      payload?.error?.message ||
      payload?.message ||
      (status === 0 ? 'Network unavailable. Check your connection or backend server.' : 'Request failed.');
    return Promise.reject({ status, code: payload?.error?.code || 'API_ERROR', message });
  }
);

export default apiClient;
