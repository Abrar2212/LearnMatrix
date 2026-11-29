import axios from 'axios';
import { ChatMessage } from './socketService';
import { config } from '../config/config';

const API_BASE_URL = `${config.apiBaseUrl}/chat`;

export const chatService = {
    getChatHistory: async (user1: string, user2: string): Promise<ChatMessage[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_BASE_URL}/history/${user1}/${user2}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getChatUsers: async (username: string): Promise<{ username: string, avatar?: string, fullName?: string }[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_BASE_URL}/users/${username}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    uploadImage: async (file: File): Promise<string> => {
        const token = localStorage.getItem('accessToken');
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data; // URL to the image
    },

    getFileUrl: (fileName: string) => {
        return `${config.backendBaseUrl}${fileName}`;
    },

    searchUsers: async (query: string): Promise<any[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${config.apiBaseUrl}/search?q=${encodeURIComponent(query)}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data.users;
    },

    markMessagesAsRead: async (sender: string, recipient: string): Promise<void> => {
        const token = localStorage.getItem('accessToken');
        await axios.post(`${API_BASE_URL}/mark-read/${sender}/${recipient}`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },

    getUnreadCount: async (username: string): Promise<number> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_BASE_URL}/unread-count/${username}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data.count;
    }
};
