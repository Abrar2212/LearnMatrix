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

  const [friendToUnfriend, setFriendToUnfriend] = useState<{ id: number; name: string } | null>(null);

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

  const handleRemoveFriend = (friendshipId: number, friendName: string) => {
    setFriendToUnfriend({ id: friendshipId, name: friendName });
  };

  const confirmUnfriend = async () => {
    if (!friendToUnfriend) return;
    try {
      await friendService.removeFriend(friendToUnfriend.id);
      await loadFriends();
      setFriendToUnfriend(null); // Close modal
    } catch (err: any) {
      alert(err.message || 'Failed to remove friend');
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
      className="friend-profile-card"
      onClick={() => navigate(`/profile?userId=${friend.userId}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/profile?userId=${friend.userId}`); }}
    >
      <div className="friend-cover" style={{ backgroundImage: `url(${friend.coverPhotoUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'})` }}>
        <div className="friend-cover-overlay"></div>
      </div>

      <div className="friend-body">
        <div className="friend-avatar">
          {friend.profilePictureUrl ? (
            <img src={friend.profilePictureUrl} alt={friend.fullName} />
          ) : (
            <div className="avatar-placeholder">
              {friend.fullName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="friend-info-section">
          <h3 className="friend-name">{friend.fullName}</h3>
          <p className="friend-username">@{friend.username}</p>
          <div className="friend-title">{friend.title || '—'}</div>
          {friend.bio && <p className="friend-bio">{friend.bio}</p>}

          <div className="friend-sections">
            <div className="friend-section">
              <div className="section-title">Actions</div>
              <div className="friend-card-actions">
                {type === 'friend' && (
                  <button
                    className="action-btn remove"
                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleRemoveFriend(friend.friendshipId, friend.fullName); }}
                  >
                    Unfriend
                  </button>
                )}
                {type === 'received' && (
                  <div className="action-row">
                    <button
                      className="action-btn accept"
                      onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleAcceptRequest(friend.friendshipId); }}
                    >
                      Accept
                    </button>
                    <button
                      className="action-btn reject"
                      onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleRejectRequest(friend.friendshipId); }}
                    >
                      Reject
                    </button>
                  </div>
                )}
                {type === 'sent' && (
                  <button
                    className="action-btn cancel"
                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleCancelRequest(friend.friendshipId); }}
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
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

      {/* Confirmation Modal */}
      {friendToUnfriend && (
        <div className="modal-overlay" onClick={() => setFriendToUnfriend(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Unfriend {friendToUnfriend.name}?</h3>
            <p className="modal-message">
              Are you sure you want to remove <strong>{friendToUnfriend.name}</strong> as a friend? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="modal-btn cancel" onClick={() => setFriendToUnfriend(null)}>
                Cancel
              </button>
              <button className="modal-btn confirm" onClick={confirmUnfriend}>
                Unfriend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FriendList;
