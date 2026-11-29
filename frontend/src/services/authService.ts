import api from './api';
import { socketService } from './socketService';

export interface SignInRequest {
  usernameOrEmail: string;
  password: string;
}

export interface SignUpRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    userId: number;
    username: string;
    email: string;
    roles: string[];
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export const authService = {
  signIn: async (credentials: SignInRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);

    if (response.data.success && response.data.data) {
      const { accessToken, refreshToken } = response.data.data;

      // Validate tokens before storing
      if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
        localStorage.setItem('accessToken', accessToken);
      }
      if (refreshToken && refreshToken !== 'undefined' && refreshToken !== 'null') {
        localStorage.setItem('refreshToken', refreshToken);
      }

      // Store user data
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }

    return response.data;
  },

  signUp: async (userData: SignUpRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/signup', userData);

    if (response.data.success && response.data.data) {
      const { accessToken, refreshToken } = response.data.data;

      // Validate tokens before storing
      if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
        localStorage.setItem('accessToken', accessToken);
      }
      if (refreshToken && refreshToken !== 'undefined' && refreshToken !== 'null') {
        localStorage.setItem('refreshToken', refreshToken);
      }

      // Store user data
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }

    return response.data;
  },

  logout: () => {
    socketService.disconnect(); // stop the old user's socket and its reconnect loop
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('user');

    // Check if token and user data exist and are valid
    if (!token || token === 'undefined' || token === 'null') {
      return false;
    }

    if (!user || user === 'undefined' || user === 'null') {
      return false;
    }

    try {
      // Validate that user data is valid JSON
      JSON.parse(user);
      return true;
    } catch (e) {
      // Invalid user data - clear storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      return false;
    }
  },

  getToken: () => {
    return localStorage.getItem('accessToken') || '';
  },

  forgotPassword: async (email: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/auth/reset-password', {
      token,
      newPassword
    });
    return response.data;
  },

  validateResetToken: async (token: string): Promise<ApiResponse<boolean>> => {
    const response = await api.get<ApiResponse<boolean>>(`/auth/validate-reset-token?token=${token}`);
    return response.data;
  }
};
