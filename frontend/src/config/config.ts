// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const BACKEND_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') || 'http://localhost:8080';
const FRONTEND_URL = window.location.origin;

export const config = {
  apiBaseUrl: API_BASE_URL,
  backendBaseUrl: BACKEND_BASE_URL,
  frontendUrl: FRONTEND_URL,
  oauthGoogleUrl: `${BACKEND_BASE_URL}/oauth2/authorize/google?redirect_uri=${FRONTEND_URL}/oauth2/redirect`,
};
