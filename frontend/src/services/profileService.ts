import axios from 'axios';
import { config } from '../config/config';
import { reuseGetResponses } from './reuseGets';

const API_BASE = config.backendBaseUrl;

// Create a separate axios instance for profile
const profileApi = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});
reuseGetResponses(profileApi);

// Add token interceptor
profileApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  bio?: string;
  avatar?: string;
  coverPhoto?: string;
  location?: string;
  company?: string;
  website?: string;
  phone?: string;
  github?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  skills: string[];
  gender?: string;
  joinedDate: string;
  isPublic: boolean;
  isContributor?: boolean;
  isAdmin?: boolean;
  stats?: {
    problemsSolved: number;
    totalSubmissions: number;
    acceptanceRate: number;
    contestRating?: number;
    score?: number;
    totalXp?: number;
    rank?: number;
    totalBattles?: number;
    battleWins?: number;
    battleLosses?: number;
    battleDraws?: number;
  };
}

export interface ProfilePost {
  id: string;
  userId: string;
  username?: string;
  profilePictureUrl?: string;
  title: string;
  content: string;
  tags: string[];
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  likes: number;
  comments: number;
  liked?: boolean;
}

export interface PostComment {
  id: number;
  postId: number;
  userId: number;
  username: string;
  profilePicture?: string;
  content: string;
  likes: number;
  createdAt: string;
  updatedAt: string;
  parentCommentId?: number;
  replies?: PostComment[];
}

class ProfileService {
  async getUserProfile(userId: string): Promise<UserProfile> {
    const response = await profileApi.get(`/api/profile/${userId}`);
    return this.mapResponse(response.data);
  }

  async getCurrentUser(): Promise<UserProfile> {
    const response = await profileApi.get('/api/profile/me');
    return this.mapResponse(response.data);
  }

  async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<UserProfile> {
    const response = await profileApi.put(`/api/profile/${userId}`, {
      username: profileData.username,
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      title: profileData.title,
      bio: profileData.bio,
      location: profileData.location,
      company: profileData.company,
      website: profileData.website,
      phone: profileData.phone,
      github: profileData.github,
      linkedin: profileData.linkedin,
      facebook: profileData.facebook,
      twitter: profileData.twitter,
      skills: profileData.skills,
      gender: profileData.gender,
      isPublic: profileData.isPublic,
    });
    return this.mapResponse(response.data);
  }

  async uploadAvatar(userId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await profileApi.post(`/api/profile/${userId}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.avatarUrl;
  }

  async uploadCoverPhoto(userId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('cover', file);
    const response = await profileApi.post(`/api/profile/${userId}/cover`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.coverUrl;
  }

  async getUserPosts(userId: string): Promise<ProfilePost[]> {
    try {
      const response = await profileApi.get(`/api/profile/${userId}/posts`);
      console.log('API Response:', response.data);
      const posts = response.data || [];
      posts.forEach((post: any, idx: number) => {
        console.log(`Post ${idx + 1}:`, {
          id: post.id,
          title: post.title,
          hasImageUrl: !!post.imageUrl,
          imageUrlLength: post.imageUrl ? post.imageUrl.length : 0,
          imageUrlPreview: post.imageUrl ? post.imageUrl.substring(0, 100) : 'null'
        });
      });
      return posts;
    } catch (err) {
      console.error('Error fetching posts:', err);
      return [];
    }
  }

  async createPost(userId: string, postData: { title: string; content: string; tags: string[]; imageUrl?: string }): Promise<ProfilePost> {
    const response = await profileApi.post(`/api/profile/${userId}/posts`, postData);
    return response.data;
  }

  async uploadPostImages(userId: string, files: File[]): Promise<string[]> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });
    const response = await profileApi.post(`/api/profile/${userId}/posts/upload-images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.imageUrls;
  }

  async deletePost(userId: string, postId: string): Promise<void> {
    await profileApi.delete(`/api/profile/${userId}/posts/${postId}`);
  }

  // Forum: Get all posts with pagination
  async getForumPosts(params: {
    page?: number;
    size?: number;
    search?: string;
    postId?: string;
    sortBy?: 'newest' | 'oldest' | 'mostLiked';
  } = {}): Promise<{
    posts: ProfilePost[];
    currentPage: number;
    totalPages: number;
    totalElements: number;
    size: number;
    hasNext: boolean;
    hasPrevious: boolean;
  }> {
    const queryParams = new URLSearchParams();
    if (params.page !== undefined) queryParams.append('page', String(params.page));
    if (params.size !== undefined) queryParams.append('size', String(params.size));
    if (params.search) queryParams.append('search', params.search);
    if (params.postId) queryParams.append('postId', params.postId);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);

    const response = await profileApi.get(`/api/profile/forum/posts?${queryParams.toString()}`);
    return response.data;
  }

  async likePost(userId: string, postId: string): Promise<{ likes: number; liked: boolean }> {
    const response = await profileApi.post(`/api/profile/${userId}/posts/${postId}/like`);
    return response.data;
  }

  async getComments(userId: string, postId: string): Promise<PostComment[]> {
    const response = await profileApi.get(`/api/profile/${userId}/posts/${postId}/comments`);
    return response.data || [];
  }

  async createComment(userId: string, postId: string, content: string): Promise<PostComment> {
    const response = await profileApi.post(`/api/profile/${userId}/posts/${postId}/comments`, { content });
    return response.data;
  }

  async createReply(userId: string, postId: string, commentId: number, content: string): Promise<PostComment> {
    const response = await profileApi.post(`/api/profile/${userId}/posts/${postId}/comments/${commentId}/reply`, { content });
    return response.data;
  }

  async likeComment(userId: string, postId: string, commentId: number): Promise<{ likes: number; liked?: boolean }> {
    const response = await profileApi.post(`/api/profile/${userId}/posts/${postId}/comments/${commentId}/like`);
    return response.data;
  }

  async deleteComment(userId: string, postId: string, commentId: number): Promise<{ comments: number }> {
    const response = await profileApi.delete(`/api/profile/${userId}/posts/${postId}/comments/${commentId}`);
    return response.data;
  }

  async createContributorProblem(userId: string, problemData: any): Promise<any> {
    const response = await profileApi.post(`/api/profile/${userId}/contributor/problems`, problemData);
    return response.data;
  }

  async getContributorProblems(userId: string): Promise<any[]> {
    try {
      const response = await profileApi.get(`/api/profile/${userId}/contributor/problems`);
      return response.data || [];
    } catch (err) {
      console.error('Failed to fetch contributor problems', err);
      return [];
    }
  }

  async submitContributorApplication(userId: string, applicationData: any): Promise<any> {
    const response = await profileApi.post(`/api/profile/${userId}/contributor/application`, applicationData);
    return response.data;
  }

  async getContributorApplications(userId: string): Promise<any[]> {
    try {
      const response = await profileApi.get(`/api/profile/${userId}/contributor/applications`);
      return response.data || [];
    } catch (err) {
      console.error('Failed to fetch contributor applications', err);
      return [];
    }
  }

  // Admin APIs
  async getAdminApplications(): Promise<any[]> {
    const response = await profileApi.get('/api/admin/applications');
    return response.data || [];
  }

  async getAdminProblems(): Promise<any[]> {
    const response = await profileApi.get('/api/admin/problems');
    return response.data || [];
  }

  async approveApplication(applicationId: number, notes?: string): Promise<any> {
    const response = await profileApi.post(`/api/admin/applications/${applicationId}/approve`, { notes });
    return response.data;
  }

  async rejectApplication(applicationId: number, notes: string): Promise<any> {
    const response = await profileApi.post(`/api/admin/applications/${applicationId}/reject`, { notes });
    return response.data;
  }

  async approveProblem(problemId: number, notes?: string): Promise<any> {
    const response = await profileApi.post(`/api/admin/problems/${problemId}/approve`, { notes });
    return response.data;
  }

  async rejectProblem(problemId: number, notes: string): Promise<any> {
    const response = await profileApi.post(`/api/admin/problems/${problemId}/reject`, { notes });
    return response.data;
  }

  async deleteProblem(problemId: number): Promise<void> {
    await profileApi.delete(`/api/admin/problems/${problemId}`);
  }

  async getContributors(): Promise<UserProfile[]> {
    const response = await profileApi.get('/api/admin/contributors');
    // Map response if necessary, assuming API returns User entities or DTOs compatible with UserProfile
    // The API returns ProfileDTOs, which mapResponse handles if format matches. 
    // Let's assume response.data is List<ProfileDTO>.
    // Verify ProfileDTO vs UserProfile: ProfileDTO fields match UserProfile interface mostly.
    return response.data;
  }

  async revokeContributor(userId: string): Promise<void> {
    await profileApi.post(`/api/admin/contributors/${userId}/revoke`);
  }

  async checkUsernameAvailability(username: string): Promise<{ available: boolean; message: string }> {
    const response = await profileApi.get('/api/profile/check-username', {
      params: { username }
    });
    return response.data;
  }

  private mapResponse(data: any): UserProfile {
    const username = data.username || 'user';
    return {
      id: String(data.id),
      username: username,
      email: data.email || '',
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      title: data.title || '',
      bio: data.bio || '',
      avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.gender === 'FEMALE' ? 'female' : 'male'}`,
      coverPhoto: data.coverPhoto || '', // no stock photo: the page draws a theme gradient instead
      location: data.location || '',
      company: data.company || '',
      website: data.website || '',
      phone: data.phone || '',
      github: data.github || data.githubUrl || '',
      linkedin: data.linkedin || data.linkedinUrl || '',
      facebook: data.facebook || data.facebookUrl || '',
      twitter: data.twitter || data.twitterUrl || '',
      skills: data.skills || [],
      gender: data.gender || 'MALE',
      joinedDate: data.joinedDate || new Date().toISOString(),
      isPublic: data.isPublic !== false,
      isContributor: !!data.isContributor,
      isAdmin: !!data.isAdmin,
      stats: data.stats || {
        problemsSolved: 0,
        totalSubmissions: 0,
        acceptanceRate: 0,
        contestRating: 0,
        score: 0,
        totalXp: 0,
        rank: undefined,
        totalBattles: 0,
        battleWins: 0,
        battleLosses: 0,
        battleDraws: 0
      }
    };
  }
}

export const profileService = new ProfileService();
