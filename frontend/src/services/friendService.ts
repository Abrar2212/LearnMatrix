import api from './api';

export interface Friend {
  friendshipId: number;
  userId: number;
  username: string;
  fullName: string;
  email: string;
  profilePictureUrl?: string;
  coverPhotoUrl?: string;
  bio?: string;
  title?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
  createdAt: string;
  updatedAt?: string;
  isRequester: boolean;
  score?: number;
}

export interface FriendNotification {
  notificationId: number;
  friendshipId: number;
  senderId: number;
  senderUsername: string;
  senderFullName: string;
  senderProfilePictureUrl?: string;
  notificationType: 'FRIEND_REQUEST' | 'FRIEND_ACCEPTED' | 'FRIEND_REJECTED';
  isRead: boolean;
  createdAt: string;
}

export interface FriendshipStatus {
  status: 'NONE' | 'FRIENDS' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'BLOCKED' | 'REJECTED';
}

class FriendService {
  // Send friend request
  async sendFriendRequest(friendId: number) {
    const response = await api.post('/friends/request', { friendId });
    return response.data;
  }

  // Accept friend request
  async acceptFriendRequest(friendshipId: number) {
    const response = await api.put(`/friends/accept/${friendshipId}`);
    return response.data;
  }

  // Reject friend request
  async rejectFriendRequest(friendshipId: number) {
    const response = await api.put(`/friends/reject/${friendshipId}`);
    return response.data;
  }

  // Remove friend or cancel request
  async removeFriend(friendshipId: number) {
    const response = await api.delete(`/friends/${friendshipId}`);
    return response.data;
  }

  // Block user
  async blockUser(friendId: number) {
    const response = await api.post(`/friends/block/${friendId}`);
    return response.data;
  }

  // Get all friends
  async getFriends(): Promise<Friend[]> {
    const response = await api.get('/friends');
    return response.data;
  }

  // Get pending requests received
  async getPendingRequestsReceived(): Promise<Friend[]> {
    const response = await api.get('/friends/requests/received');
    return response.data;
  }

  // Get pending requests sent
  async getPendingRequestsSent(): Promise<Friend[]> {
    const response = await api.get('/friends/requests/sent');
    return response.data;
  }

  // Get friend count
  async getFriendCount(): Promise<number> {
    const response = await api.get('/friends/count');
    return response.data.count;
  }

  // Check friendship status
  async getFriendshipStatus(friendId: number): Promise<string> {
    const response = await api.get(`/friends/status/${friendId}`);
    return response.data.status;
  }

  // Get all notifications
  async getNotifications(): Promise<FriendNotification[]> {
    const response = await api.get('/friends/notifications');
    return response.data;
  }

  // Get unread notifications
  async getUnreadNotifications(): Promise<FriendNotification[]> {
    const response = await api.get('/friends/notifications/unread');
    return response.data;
  }

  // Get unread notification count
  async getUnreadNotificationCount(): Promise<number> {
    const response = await api.get('/friends/notifications/unread/count');
    return response.data.count;
  }

  // Mark notification as read
  async markNotificationAsRead(notificationId: number) {
    const response = await api.put(`/friends/notifications/${notificationId}/read`);
    return response.data;
  }

  // Mark all notifications as read
  async markAllNotificationsAsRead() {
    const response = await api.put('/friends/notifications/read-all');
    return response.data;
  }
}

export default new FriendService();
