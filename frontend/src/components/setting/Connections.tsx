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
                friendService.getPendingRequestsSent()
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
            loadData(); // Refresh all lists
        } catch (err) { console.error(err); }
    };

    const handleReject = async (id: number) => {
        try {
            await friendService.rejectFriendRequest(id);
            loadData();
        } catch (err) { console.error(err); }
    };

    const handleCancel = async (id: number) => {
        try {
            await friendService.removeFriend(id);
            loadData();
        } catch (err) { console.error(err); }
    };

    const handleUnfriend = async (id: number) => {
        if (!window.confirm('Are you sure you want to unfriend this user?')) return;
        try {
            await friendService.removeFriend(id);
            loadData();
        } catch (err) { console.error(err); }
    };

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>Loading connections...</div>;

    const renderList = (data: Friend[], type: 'friends' | 'received' | 'sent') => {
        if (data.length === 0) {
            return (
                <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280', background: '#f9fafb', borderRadius: '12px' }}>
                    <p>No {type === 'friends' ? 'friends' : (type === 'received' ? 'received requests' : 'sent requests')} found.</p>
                </div>
            );
        }

        return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {data.map(user => (
                    <div key={user.friendshipId} style={{
                        padding: '16px',
                        background: '#fff',
                        borderRadius: '12px',
                        border: '1px solid #e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                    }}>
                        <img
                            src={user.profilePictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                            alt={user.username}
                            style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', cursor: 'pointer' }}
                            onClick={() => navigate(`/profile?userId=${user.userId}`)}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                                style={{ fontWeight: 600, color: '#111827', cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                onClick={() => navigate(`/profile?userId=${user.userId}`)}
                            >
                                {user.fullName}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>@{user.username}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {type === 'received' && (
                                <>
                                    <button
                                        onClick={() => handleAccept(user.friendshipId)}
                                        style={{ padding: '6px', background: '#09090b', color: '#ffffff', border: '1px solid #09090b', borderRadius: '6px', cursor: 'pointer' }}
                                        title="Accept"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                    </button>
                                    <button
                                        onClick={() => handleReject(user.friendshipId)}
                                        style={{ padding: '6px', background: '#ffffff', color: '#09090b', border: '1px solid #d4d4d8', borderRadius: '6px', cursor: 'pointer' }}
                                        title="Reject"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
                                </>
                            )}
                            {type === 'sent' && (
                                <button
                                    onClick={() => handleCancel(user.friendshipId)}
                                    style={{ padding: '6px 12px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}
                                >
                                    Cancel
                                </button>
                            )}
                            {type === 'friends' && (
                                <button
                                    onClick={() => handleUnfriend(user.friendshipId)}
                                    style={{ padding: '6px', background: 'transparent', color: '#9ca3af', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                                    title="Unfriend"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path><line x1="18" y1="9" x2="12" y2="15"></line><line x1="12" y1="9" x2="18" y2="15"></line></svg>
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', color: '#111827' }}>Connections</h2>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid #e5e7eb', paddingBottom: '1px' }}>
                <button
                    onClick={() => setActiveTab('friends')}
                    style={{
                        padding: '8px 16px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'friends' ? '2px solid #000' : '2px solid transparent',
                        color: activeTab === 'friends' ? '#000' : '#6b7280',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    Friends ({friends.length})
                </button>
                <button
                    onClick={() => setActiveTab('received')}
                    style={{
                        padding: '8px 16px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'received' ? '2px solid #000' : '2px solid transparent',
                        color: activeTab === 'received' ? '#000' : '#6b7280',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    Received ({receivedRequests.length})
                </button>
                <button
                    onClick={() => setActiveTab('sent')}
                    style={{
                        padding: '8px 16px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'sent' ? '2px solid #000' : '2px solid transparent',
                        color: activeTab === 'sent' ? '#000' : '#6b7280',
                        fontWeight: 600,
                        cursor: 'pointer'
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
