import { api } from './api';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  bio?: string;
  avatar?: string;
  location?: string;
  company?: string;
  website?: string;
  github?: string;
  linkedin?: string;
  skills: string[];
  joinedDate: string;
  isPublic: boolean;
  stats?: {
    problemsSolved: number;
    totalSubmissions: number;
    acceptanceRate: number;
    contestRating?: number;
  };
}

export interface ProfilePost {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  likes: number;
  comments: number;
}

class ProfileService {
  async getUserProfile(userId: string): Promise<UserProfile> {
    try {
      const response = await api.get(`/api/profile/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const response = await api.put(`/api/profile/${userId}`, profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  async uploadAvatar(userId: string, file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const response = await api.post(`/api/profile/${userId}/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.avatarUrl;
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  }

  async getUserPosts(userId: string): Promise<ProfilePost[]> {
    try {
      const response = await api.get(`/api/profile/${userId}/posts`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user posts:', error);
      return [];
    }
  }

  async createPost(userId: string, postData: Omit<ProfilePost, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'likes' | 'comments'>): Promise<ProfilePost> {
    try {
      const response = await api.post(`/api/profile/${userId}/posts`, postData);
      return response.data;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  }

  async deletePost(userId: string, postId: string): Promise<void> {
    try {
      await api.delete(`/api/profile/${userId}/posts/${postId}`);
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  }
}

export const profileService = new ProfileService();