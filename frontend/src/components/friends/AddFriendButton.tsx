import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import friendService from '../../services/friendService';
import './AddFriendButton.css';

interface AddFriendButtonProps {
  userId: number;
  username?: string;
  onStatusChange?: () => void;
}

const AddFriendButton: React.FC<AddFriendButtonProps> = ({ userId, username, onStatusChange }) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>('NONE');
  const [loading, setLoading] = useState(false);
  const [friendshipId, setFriendshipId] = useState<number | null>(null);

  useEffect(() => {
    checkFriendshipStatus();
  }, [userId]);

  const checkFriendshipStatus = async () => {
    try {
      const statusData = await friendService.getFriendshipStatus(userId);
      setStatus(statusData);

      // If there's a pending or accepted friendship, get the friendshipId
      if (statusData !== 'NONE') {
        const [friends, pendingReceived, pendingSent] = await Promise.all([
          friendService.getFriends(),
          friendService.getPendingRequestsReceived(),
          friendService.getPendingRequestsSent(),
        ]);

        const allFriendships = [...friends, ...pendingReceived, ...pendingSent];
        const friendship = allFriendships.find(f => f.userId === userId);
        if (friendship) {
          setFriendshipId(friendship.friendshipId);
        }
      }
    } catch (err) {
      console.error('Failed to check friendship status:', err);
    }
  };

  const handleSendRequest = async () => {
    try {
      setLoading(true);
      const response = await friendService.sendFriendRequest(userId);
      setStatus('PENDING_SENT');
      setFriendshipId(response.data.friendshipId);
      onStatusChange?.();
    } catch (err: any) {
      alert(err.message || 'Failed to send friend request');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    if (!friendshipId) return;
    try {
      setLoading(true);
      await friendService.acceptFriendRequest(friendshipId);
      setStatus('FRIENDS');
      onStatusChange?.();
    } catch (err: any) {
      alert(err.message || 'Failed to accept friend request');
    } finally {
      setLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!friendshipId) return;
    try {
      setLoading(true);
      await friendService.rejectFriendRequest(friendshipId);
      setStatus('NONE');
      setFriendshipId(null);
      onStatusChange?.();
    } catch (err: any) {
      alert(err.message || 'Failed to reject friend request');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!friendshipId) return;
    if (window.confirm('Are you sure you want to remove this friend?')) {
      try {
        setLoading(true);
        await friendService.removeFriend(friendshipId);
        setStatus('NONE');
        setFriendshipId(null);
        onStatusChange?.();
      } catch (err: any) {
        alert(err.message || 'Failed to remove friend');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCancelRequest = async () => {
    if (!friendshipId) return;
    try {
      setLoading(true);
      await friendService.removeFriend(friendshipId);
      setStatus('NONE');
      setFriendshipId(null);
      onStatusChange?.();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel request');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'NONE') {
    return (
      <button
        className="add-friend-btn"
        onClick={handleSendRequest}
        disabled={loading}
      >
        {loading ? 'Sending...' : 'Add Friend'}
      </button>
    );
  }

  if (status === 'PENDING_SENT') {
    return (
      <button
        className="add-friend-btn pending"
        onClick={handleCancelRequest}
        disabled={loading}
      >
        {loading ? 'Canceling...' : 'Request Sent'}
      </button>
    );
  }

  if (status === 'PENDING_RECEIVED') {
    return (
      <div className="friend-request-actions">
        <button
          className="add-friend-btn accept"
          onClick={handleAcceptRequest}
          disabled={loading}
        >
          {loading ? 'Accepting...' : 'Accept'}
        </button>
        <button
          className="add-friend-btn reject"
          onClick={handleRejectRequest}
          disabled={loading}
        >
          {loading ? 'Rejecting...' : 'Reject'}
        </button>
      </div>
    );
  }

  if (status === 'FRIENDS') {
    return (
      <div className="friend-action-group">
        <button
          className="add-friend-btn friends"
          onClick={handleRemoveFriend}
          disabled={loading}
        >
          {loading ? 'Removing...' : 'Friends ✓'}
        </button>
        {username && (
          <button
            className="add-friend-btn message-btn"
            onClick={() => navigate(`/chat?recipient=${username}`)}
          >
            <i className="fas fa-comment"></i> Message
          </button>
        )}
      </div>
    );
  }

  if (status === 'BLOCKED') {
    return (
      <button className="add-friend-btn blocked" disabled>
        Blocked
      </button>
    );
  }

  return null;
};

export default AddFriendButton;
