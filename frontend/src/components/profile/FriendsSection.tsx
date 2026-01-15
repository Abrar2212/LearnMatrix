import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import friendService, { Friend } from '../../services/friendService';
import './FriendsSection.css';

interface FriendsSectionProps {
  userId: string;
  isOwnProfile: boolean;
}

const FriendsSection: React.FC<FriendsSectionProps> = ({ userId, isOwnProfile }) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOwnProfile) {
      loadFriends();
    } else {
      setLoading(false);
    }
  }, [userId, isOwnProfile]);

  const loadFriends = async () => {
    try {
      setLoading(true);
      const friendsData = await friendService.getFriends();
      setFriends(friendsData.slice(0, 3)); // Show only first 3 friends

      if (isOwnProfile) {
        const pendingReceived = await friendService.getPendingRequestsReceived();
        setPendingCount(pendingReceived.length);
      }
    } catch (err) {
      console.error('Error loading friends:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAll = () => {
    navigate('/friends');
  };

  const handleFriendClick = (friendUserId: number) => {
    navigate(`/profile?userId=${friendUserId}`);
  };

  if (loading) {
    return (
      <div className="info-card friends-card">
        <h3>Friends</h3>
        <div className="friends-loading">Loading...</div>
      </div>
    );
  }

  // Only show friends list to profile owner
  if (!isOwnProfile) {
    return null;
  }

  return (
    <div className="info-card friends-card">
      <div className="friends-header">
        <h3>Friends ({friends.length})</h3>
        <button className="view-all-btn" onClick={handleViewAll}>
          View All
        </button>
      </div>

      {pendingCount > 0 && isOwnProfile && (
        <div className="pending-requests-banner" onClick={handleViewAll}>
          <span className="pending-icon">👥</span>
          <span className="pending-text">
            {pendingCount} pending friend {pendingCount === 1 ? 'request' : 'requests'}
          </span>
          <span className="pending-arrow">→</span>
        </div>
      )}

      {friends.length > 0 ? (
        <div className="friends-grid">
          {friends.map((friend) => (
            <div
              key={friend.friendshipId}
              className="friend-item"
              onClick={() => handleFriendClick(friend.userId)}
            >
              <div className="friend-avatar-small">
                {friend.profilePictureUrl ? (
                  <img src={friend.profilePictureUrl} alt={friend.fullName} />
                ) : (
                  <div className="avatar-placeholder-small">
                    {friend.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="friend-name-small">{friend.fullName}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-friends">
          <p>No friends yet</p>
          {isOwnProfile && (
            <button className="find-friends-btn" onClick={handleViewAll}>
              Find Friends
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FriendsSection;
