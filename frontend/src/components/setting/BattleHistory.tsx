import React, { useEffect, useState } from 'react';
import battleService, { Battle } from '../../services/battleService';
import { profileService, UserProfile } from '../../services/profileService';
import { useNavigate } from 'react-router-dom';

const BattleHistory: React.FC = () => {
    const [battles, setBattles] = useState<Battle[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [user, battlesData] = await Promise.all([
                    profileService.getCurrentUser(),
                    battleService.getMyBattles()
                ]);
                setCurrentUser(user);
                // Sort by date desc (newest first)
                const sorted = (battlesData || []).sort((a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                setBattles(sorted);
            } catch (err) {
                console.error('Failed to load battle history:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getResult = (battle: Battle) => {
        if (battle.status !== 'COMPLETED') return battle.status;

        if (battle.battleType === 'SELF') return 'Completed';

        if (!battle.winnerId) return 'Draw';

        return battle.winnerId === Number(currentUser?.id) ? 'Victory' : 'Defeat';
    };

    const getResultColor = (result: string) => {
        switch (result) {
            case 'Victory': return '#10b981'; // Green
            case 'Defeat': return '#ef4444'; // Red
            case 'Draw': return '#f59e0b'; // Yellow/Orange
            case 'Completed': return '#3b82f6'; // Blue
            case 'PENDING': return '#9ca3af'; // Gray
            default: return '#6b7280';
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                Loading battle history...
            </div>
        );
    }

    return (
        <div className="battle-history-container" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', color: '#111827' }}>Battle History</h2>

            {battles.length === 0 ? (
                <div style={{
                    padding: '40px',
                    textAlign: 'center',
                    background: '#f9fafb',
                    borderRadius: '12px',
                    color: '#6b7280'
                }}>
                    <p>No battles found. Start a battle to see your history here!</p>
                    <button
                        onClick={() => navigate('/battles')}
                        style={{
                            marginTop: '16px',
                            padding: '8px 16px',
                            background: '#000000',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 600
                        }}
                    >
                        Go to Battles
                    </button>
                </div>
            ) : (
                <div style={{ overflowX: 'auto', background: '#fff', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '16px', fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>Status</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>Problem</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>Type</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>Opponent</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>Date</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>Result</th>
                            </tr>
                        </thead>
                        <tbody>
                            {battles.map((battle) => {
                                const result = getResult(battle);
                                return (
                                    <tr key={battle.battleId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{
                                                display: 'inline-block',
                                                width: '8px',
                                                height: '8px',
                                                borderRadius: '50%',
                                                background: battle.status === 'COMPLETED' ? '#10b981' : (battle.status === 'ACTIVE' ? '#3b82f6' : '#9ca3af'),
                                                marginRight: '8px'
                                            }}></span>
                                            {battle.status}
                                        </td>
                                        <td style={{ padding: '16px', fontWeight: 500, color: '#111827' }}>
                                            {battle.problemTitle}
                                        </td>
                                        <td style={{ padding: '16px', color: '#4b5563' }}>
                                            {battle.battleType === 'SELF' ? '🎯 Self' : (battle.battleType === 'FRIEND' ? '⚔️ Friend' : '🎲 Random')}
                                        </td>
                                        <td style={{ padding: '16px', color: '#4b5563' }}>
                                            {battle.opponentUsername ? `@${battle.opponentUsername}` : '—'}
                                        </td>
                                        <td style={{ padding: '16px', color: '#6b7280', fontSize: '0.875rem' }}>
                                            {new Date(battle.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{
                                                color: getResultColor(result),
                                                fontWeight: 600,
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                background: `${getResultColor(result)}15`,
                                                fontSize: '0.875rem'
                                            }}>
                                                {result}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BattleHistory;
