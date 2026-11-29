import axios from 'axios';
import { reuseGetResponses } from './reuseGets';

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
reuseGetResponses(api);

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors
    if (error.response?.status === 401) {
      // Don't auto-logout for these cases:
      // 1. Online judge submissions (different auth)
      // 2. Already tried refresh (prevent infinite loop)
      // 3. Login/signup endpoints (user not logged in yet)
      const isAuthEndpoint = originalRequest?.url?.includes('/auth/login') ||
        originalRequest?.url?.includes('/auth/signup');
      const isOJEndpoint = originalRequest?.url?.includes('/online-judge/submissions');
      const alreadyRetried = originalRequest._retry;

      if (isAuthEndpoint || isOJEndpoint || alreadyRetried) {
        return Promise.reject(error);
      }

      // Mark request as retried to prevent loops
      originalRequest._retry = true;

      // Check if we have a valid token
      const token = localStorage.getItem('accessToken');
      if (!token || token === 'undefined' || token === 'null') {
        // No valid token - redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/';
        return Promise.reject(error);
      }

      // If we reach here, token exists but request failed
      // This could be a temporary issue, let's not logout immediately
      console.warn('API call failed with 401, but token exists. Request may be retried.');
    }

    return Promise.reject(error);
  }
);

export default api;
