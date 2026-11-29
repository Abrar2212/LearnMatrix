import React, { useEffect, useState } from 'react';
import friendService, { Friend } from '../../services/friendService';
import { useNavigate } from 'react-router-dom';

const Connections: React.FC = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<Friend[]>([]);
  const [sentRequests, setSentRequests] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'friends' | 'received' | 'sent'>('friends');
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [friendsData, receivedData, sentData] = await Promise.all([
        friendService.getFriends(),
        friendService.getPendingRequestsReceived(),
        friendService.getPendingRequestsSent(),
      ]);
      setFriends(friendsData || []);
      setReceivedRequests(receivedData || []);
      setSentRequests(sentData || []);
    } catch (err) {
      console.error('Failed to load connections:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await friendService.acceptFriendRequest(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id: number) => {
    try {
      await friendService.rejectFriendRequest(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await friendService.removeFriend(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUnfriend = async (id: number) => {
    if (!window.confirm('Are you sure you want to unfriend this user?')) return;
    try {
      await friendService.removeFriend(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#71717a' }}>
        Loading connections...
      </div>
    );
  }

  const renderList = (data: Friend[], type: 'friends' | 'received' | 'sent') => {
    if (data.length === 0) {
      return (
        <div
          style={{
            padding: '44px 20px',
            textAlign: 'center',
            color: '#71717a',
            background: '#fafafa',
            border: '1px dashed #d4d4d8',
            borderRadius: '12px',
          }}
        >
          <p style={{ margin: 0 }}>
            No{' '}
            {type === 'friends'
              ? 'friends'
              : type === 'received'
                ? 'received requests'
                : 'sent requests'}{' '}
            found.
          </p>
        </div>
      );
    }

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '14px',
        }}
      >
        {data.map((user) => (
          <div
            key={user.friendshipId}
            style={{
              padding: '16px',
              background: '#fafafa',
              borderRadius: '12px',
              border: '1px solid #e4e4e7',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <img
              src={
                user.profilePictureUrl ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
              }
              alt={user.username}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                objectFit: 'cover',
                cursor: 'pointer',
                border: '2px solid #ffffff',
                boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
              }}
              onClick={() => navigate(`/profile?userId=${user.userId}`)}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  color: '#09090b',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                onClick={() => navigate(`/profile?userId=${user.userId}`)}
              >
                {user.fullName}
              </div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: '#71717a',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                @{user.username}
                {user.score !== undefined ? ` · ${user.score} pts` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {type === 'received' && (
                <>
                  <button
                    onClick={() => handleAccept(user.friendshipId)}
                    style={{
                      padding: '6px 10px',
                      background: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                    }}
                    title="Accept"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleReject(user.friendshipId)}
                    style={{
                      padding: '6px 10px',
                      background: '#fff1f2',
                      color: '#be123c',
                      border: '1px solid #fecdd3',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                    }}
                    title="Decline"
                  >
                    Decline
                  </button>
                </>
              )}
              {type === 'sent' && (
                <button
                  onClick={() => handleCancel(user.friendshipId)}
                  style={{
                    padding: '6px 12px',
                    background: '#ffffff',
                    color: '#52525b',
                    border: '1px solid #e4e4e7',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  Cancel
                </button>
              )}
              {type === 'friends' && (
                <>
                  <button
                    onClick={() => navigate(`/chat?recipient=${user.username}`)}
                    style={{
                      padding: '7px 10px',
                      background: '#ffffff',
                      color: '#09090b',
                      border: '1px solid #e4e4e7',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                    title={`Message @${user.username}`}
                  >
                    <i className="fas fa-comment" aria-hidden="true"></i>
                  </button>
                  <button
                    onClick={() => handleUnfriend(user.friendshipId)}
                    style={{
                      padding: '7px 10px',
                      background: '#fff1f2',
                      color: '#be123c',
                      border: '1px solid #fecdd3',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                    title="Remove friend"
                  >
                    <i className="fas fa-user-minus" aria-hidden="true"></i>
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: '#09090b' }}>
            Connections
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#71717a' }}>
            Manage your friends and incoming/outgoing connection requests.
          </p>
        </div>
        <button
          onClick={() => navigate('/friends')}
          style={{
            padding: '8px 16px',
            background: '#09090b',
            color: '#ffffff',
            border: '1px solid #09090b',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '0.84rem',
            cursor: 'pointer',
          }}
        >
          Discover People
        </button>
      </div>

      <div
        style={{
          display: 'inline-flex',
          gap: '4px',
          padding: '4px',
          background: '#f4f4f5',
          border: '1px solid #e4e4e7',
          borderRadius: '10px',
          marginBottom: '20px',
        }}
      >
        <button
          onClick={() => setActiveTab('friends')}
          style={{
            padding: '7px 16px',
            background: activeTab === 'friends' ? '#ffffff' : 'transparent',
            border: activeTab === 'friends' ? '1px solid #e4e4e7' : '1px solid transparent',
            boxShadow: activeTab === 'friends' ? '0 1px 2px rgba(9,9,11,0.06)' : 'none',
            borderRadius: '7px',
            color: activeTab === 'friends' ? '#09090b' : '#52525b',
            fontWeight: 700,
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          Friends ({friends.length})
        </button>
        <button
          onClick={() => setActiveTab('received')}
          style={{
            padding: '7px 16px',
            background: activeTab === 'received' ? '#ffffff' : 'transparent',
            border: activeTab === 'received' ? '1px solid #e4e4e7' : '1px solid transparent',
            boxShadow: activeTab === 'received' ? '0 1px 2px rgba(9,9,11,0.06)' : 'none',
            borderRadius: '7px',
            color:
              activeTab === 'received'
                ? '#09090b'
                : receivedRequests.length > 0
                  ? '#b45309'
                  : '#52525b',
            fontWeight: 700,
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          Received ({receivedRequests.length})
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          style={{
            padding: '7px 16px',
            background: activeTab === 'sent' ? '#ffffff' : 'transparent',
            border: activeTab === 'sent' ? '1px solid #e4e4e7' : '1px solid transparent',
            boxShadow: activeTab === 'sent' ? '0 1px 2px rgba(9,9,11,0.06)' : 'none',
            borderRadius: '7px',
            color: activeTab === 'sent' ? '#09090b' : '#52525b',
            fontWeight: 700,
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          Sent ({sentRequests.length})
        </button>
      </div>

      {activeTab === 'friends' && renderList(friends, 'friends')}
      {activeTab === 'received' && renderList(receivedRequests, 'received')}
      {activeTab === 'sent' && renderList(sentRequests, 'sent')}
    </div>
  );
};

export default Connections;
