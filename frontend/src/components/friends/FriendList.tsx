import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import friendService, { Friend } from '../../services/friendService';
import ActionButton from '../button/ActionButton';
import './FriendList.css';

const FriendList: React.FC = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingReceived, setPendingReceived] = useState<Friend[]>([]);
  const [pendingSent, setPendingSent] = useState<Friend[]>([]);
  const [activeTab, setActiveTab] = useState<'friends' | 'received' | 'sent'>('friends');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    try {
      setLoading(true);
      const [friendsData, receivedData, sentData] = await Promise.all([
        friendService.getFriends(),
        friendService.getPendingRequestsReceived(),
        friendService.getPendingRequestsSent(),
      ]);

      setFriends(friendsData);
      setPendingReceived(receivedData);
      setPendingSent(sentData);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load friends');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (friendshipId: number) => {
    try {
      await friendService.acceptFriendRequest(friendshipId);
      await loadFriends();
    } catch (err: any) {
      alert(err.message || 'Failed to accept friend request');
    }
  };

  const handleRejectRequest = async (friendshipId: number) => {
    try {
      await friendService.rejectFriendRequest(friendshipId);
      await loadFriends();
    } catch (err: any) {
      alert(err.message || 'Failed to reject friend request');
    }
  };

  const handleRemoveFriend = async (friendshipId: number) => {
    if (window.confirm('Are you sure you want to remove this friend?')) {
      try {
        await friendService.removeFriend(friendshipId);
        await loadFriends();
      } catch (err: any) {
        alert(err.message || 'Failed to remove friend');
      }
    }
  };

  const handleCancelRequest = async (friendshipId: number) => {
    try {
      await friendService.removeFriend(friendshipId);
      await loadFriends();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel request');
    }
  };

  const renderFriendCard = (friend: Friend, type: 'friend' | 'received' | 'sent') => (
    <div
      key={friend.friendshipId}
      className="friend-card"
      onClick={() => navigate(`/profile?userId=${friend.userId}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/profile?userId=${friend.userId}`); }}
    >
      <div className="friend-avatar">
        {friend.profilePictureUrl ? (
          <img src={friend.profilePictureUrl} alt={friend.fullName} />
        ) : (
          <div className="avatar-placeholder">
            {friend.fullName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <div className="friend-info">
        <h3>{friend.fullName}</h3>
        <p className="username">@{friend.username}</p>
        {friend.title && <p className="title">{friend.title}</p>}
        {friend.bio && <p className="bio">{friend.bio}</p>}
      </div>
      <div className="friend-actions">
        {type === 'friend' && (
          <ActionButton
            color="error"
            onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleRemoveFriend(friend.friendshipId); }}
          >
            Remove Friend
          </ActionButton>
        )}
        {type === 'received' && (
          <>
            <ActionButton
              color="success"
              onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleAcceptRequest(friend.friendshipId); }}
            >
              Accept
            </ActionButton>
            <ActionButton
              color="error"
              variant="outlined"
              onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleRejectRequest(friend.friendshipId); }}
            >
              Reject
            </ActionButton>
          </>
        )}
        {type === 'sent' && (
          <ActionButton
            color="secondary"
            onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleCancelRequest(friend.friendshipId); }}
          >
            Cancel Request
          </ActionButton>
        )}
      </div>
    </div>
  );

  if (loading) {
    return <div className="loading">Loading friends...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="friend-list-container">
      <div className="friend-list-header">
        <h1>Friends</h1>
        <div className="tabs">
          <button
            className={activeTab === 'friends' ? 'active' : ''}
            onClick={() => setActiveTab('friends')}
          >
            Friends ({friends.length})
          </button>
          <button
            className={activeTab === 'received' ? 'active' : ''}
            onClick={() => setActiveTab('received')}
          >
            Requests ({pendingReceived.length})
          </button>
          <button
            className={activeTab === 'sent' ? 'active' : ''}
            onClick={() => setActiveTab('sent')}
          >
            Sent ({pendingSent.length})
          </button>
        </div>
      </div>

      <div className="friend-list-content">
        {activeTab === 'friends' && (
          <div className="friends-grid">
            {friends.length === 0 ? (
              <p className="empty-message">You don't have any friends yet.</p>
            ) : (
              friends.map((friend) => renderFriendCard(friend, 'friend'))
            )}
          </div>
        )}

        {activeTab === 'received' && (
          <div className="friends-grid">
            {pendingReceived.length === 0 ? (
              <p className="empty-message">No pending friend requests.</p>
            ) : (
              pendingReceived.map((friend) => renderFriendCard(friend, 'received'))
            )}
          </div>
        )}

        {activeTab === 'sent' && (
          <div className="friends-grid">
            {pendingSent.length === 0 ? (
              <p className="empty-message">No pending sent requests.</p>
            ) : (
              pendingSent.map((friend) => renderFriendCard(friend, 'sent'))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendList;
