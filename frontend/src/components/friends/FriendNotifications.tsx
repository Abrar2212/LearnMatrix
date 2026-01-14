import React, { useEffect, useState } from 'react';
import friendService, { FriendNotification } from '../../services/friendService';
import './FriendNotifications.css';

const FriendNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<FriendNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadNotifications();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const [notificationsData, count] = await Promise.all([
        friendService.getUnreadNotifications(),
        friendService.getUnreadNotificationCount(),
      ]);

      setNotifications(notificationsData);
      setUnreadCount(count);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load notifications:', err);
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await friendService.markNotificationAsRead(notificationId);
      await loadNotifications();
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await friendService.markAllNotificationsAsRead();
      await loadNotifications();
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const getNotificationMessage = (notification: FriendNotification) => {
    switch (notification.notificationType) {
      case 'FRIEND_REQUEST':
        return `${notification.senderFullName} sent you a friend request`;
      case 'FRIEND_ACCEPTED':
        return `${notification.senderFullName} accepted your friend request`;
      case 'FRIEND_REJECTED':
        return `${notification.senderFullName} declined your friend request`;
      default:
        return 'New notification';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'FRIEND_REQUEST':
        return '👋';
      case 'FRIEND_ACCEPTED':
        return '✅';
      case 'FRIEND_REJECTED':
        return '❌';
      default:
        return '🔔';
    }
  };

  return (
    <div className="friend-notifications">
      <button
        className="notification-bell"
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <i className={unreadCount > 0 ? "fa-solid fa-bell" : "fa-regular fa-bell"}></i>
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                className="mark-all-read"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="notifications-list">
            {loading ? (
              <div className="loading-notifications">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="no-notifications">No new notifications</div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.notificationId}
                  className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                  onClick={() => handleMarkAsRead(notification.notificationId)}
                >
                  <div className="notification-avatar">
                    {notification.senderProfilePictureUrl ? (
                      <img
                        src={notification.senderProfilePictureUrl}
                        alt={notification.senderFullName}
                      />
                    ) : (
                      <div className="avatar-placeholder">
                        {notification.senderFullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="notification-content">
                    <div className="notification-icon">
                      {getNotificationIcon(notification.notificationType)}
                    </div>
                    <p className="notification-message">
                      {getNotificationMessage(notification)}
                    </p>
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FriendNotifications;
