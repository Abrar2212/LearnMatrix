import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import notificationService, { GeneralNotification } from '../../services/notificationService';
import { authService } from '../../services/authService';
import { socketService } from '../../services/socketService';
import './FriendNotifications.css';

const FriendNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<GeneralNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadNotifications();

    // Subscribe to real-time notifications
    const user = authService.getCurrentUser();
    if (user) {
      socketService.subscribeToNotifications(user.username, (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);

        // Optional: Show toast or sound
        const audio = new Audio('/notification.mp3'); // Assuming file exists or fails silently
        audio.play().catch(() => { });
      });
    }

    // Poll for new notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const loadNotifications = async () => {
    try {
      const [notificationsData, count] = await Promise.all([
        notificationService.getUnreadNotifications(),
        notificationService.getUnreadCount(),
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
      await notificationService.markAsRead(notificationId);
      await loadNotifications();
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      await loadNotifications();
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const handleNotificationClick = async (notification: GeneralNotification) => {
    handleMarkAsRead(notification.notificationId);

    // Navigate based on notification type
    switch (notification.type) {
      case 'FRIEND_REQUEST':
      case 'FRIEND_ACCEPTED':
      case 'FRIEND_REJECTED':
        navigate(`/profile?userId=${notification.actorId}`);
        break;
      case 'POST_LIKE':
      case 'POST_COMMENT':
      case 'COMMENT_LIKE':
      case 'COMMENT_REPLY':
        // Navigate to post
        if (notification.entityId) {
          navigate(`/forum?postId=${notification.entityId}`);
        } else {
          navigate(`/profile?userId=${notification.userId}`);
        }
        break;
      case 'BATTLE_INVITE':
        // Navigate to battles page pending tab to accept/decline
        navigate('/battles');
        break;
      case 'BATTLE_ACCEPTED':
        // Navigate to battle arena
        if (notification.entityId) {
          navigate(`/battles/${notification.entityId}`);
        }
        break;
      default:
        break;
    }
    setShowDropdown(false);
  };

  const getNotificationMessage = (notification: GeneralNotification) => {
    // Use the message from backend if available
    if (notification.message) {
      return notification.message;
    }

    // Fallback to client-side message generation
    switch (notification.type) {
      case 'FRIEND_REQUEST':
        return `${notification.actorFullName} sent you a friend request`;
      case 'FRIEND_ACCEPTED':
        return `${notification.actorFullName} accepted your friend request`;
      case 'FRIEND_REJECTED':
        return `${notification.actorFullName} declined your friend request`;
      case 'POST_LIKE':
        return `${notification.actorFullName} liked your post`;
      case 'COMMENT_LIKE':
        return `${notification.actorFullName} liked your comment`;
      case 'POST_COMMENT':
        return `${notification.actorFullName} commented on your post`;
      case 'COMMENT_REPLY':
        return `${notification.actorFullName} replied to your comment`;
      case 'BATTLE_INVITE':
        return `${notification.actorFullName} invited you to a battle`;
      case 'BATTLE_ACCEPTED':
        return `${notification.actorFullName} accepted your battle invitation`;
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
      case 'POST_LIKE':
      case 'COMMENT_LIKE':
        return '❤️';
      case 'POST_COMMENT':
      case 'COMMENT_REPLY':
        return '💬';
      case 'BATTLE_INVITE':
        return '⚔️';
      case 'BATTLE_ACCEPTED':
        return '🎯';
      default:
        return '🔔';
    }
  };

  return (
    <div className="friend-notifications" ref={dropdownRef}>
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
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-avatar">
                    {notification.actorProfilePicture ? (
                      <img
                        src={notification.actorProfilePicture}
                        alt={notification.actorFullName}
                      />
                    ) : (
                      <div className="avatar-placeholder">
                        {notification.actorFullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="notification-content">
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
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
