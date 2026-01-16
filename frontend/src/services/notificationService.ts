import api from './api';

export interface GeneralNotification {
  notificationId: number;
  userId: number;
  actorId: number;
  actorUsername: string;
  actorFullName: string;
  actorProfilePicture?: string;
  type: 'FRIEND_REQUEST' | 'FRIEND_ACCEPTED' | 'FRIEND_REJECTED' | 'POST_LIKE' | 'COMMENT_LIKE' | 'POST_COMMENT' | 'COMMENT_REPLY' | 'BATTLE_INVITE' | 'BATTLE_ACCEPTED' | 'CONTRIB_APP' | 'APP_APPROVED' | 'APP_REJECTED' | 'CONTRIB_PROB' | 'PROB_APPROVED' | 'PROB_REJECTED';
  entityType?: string;
  entityId?: number;
  message?: string;
  isRead: boolean;
  createdAt: string;
}

// Response types for API calls
interface UnreadCountResponse {
  count: number;
}

class NotificationService {
  // Get all notifications
  async getNotifications(): Promise<GeneralNotification[]> {
    try {
      const response = await api.get<GeneralNotification[]>('/notifications');
      return response.data || [];
    } catch (err) {
      console.error('Error getting notifications:', err);
      return [];
    }
  }

  // Get unread notifications
  async getUnreadNotifications(): Promise<GeneralNotification[]> {
    try {
      const response = await api.get<GeneralNotification[]>('/notifications/unread');
      return response.data || [];
    } catch (err) {
      console.error('Error getting unread notifications:', err);
      return [];
    }
  }

  // Get unread notification count
  async getUnreadCount(): Promise<number> {
    try {
      const response = await api.get<UnreadCountResponse>('/notifications/unread/count');
      return response.data.count || 0;
    } catch (err) {
      console.error('Error getting unread count:', err);
      return 0;
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: number): Promise<void> {
    try {
      await api.put(`/notifications/${notificationId}/read`);
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw err;
    }
  }

  // Mark all notifications as read
  async markAllAsRead(): Promise<void> {
    try {
      await api.put('/notifications/read-all');
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      throw err;
    }
  }
}

export default new NotificationService();
