import React, { useEffect, useState } from 'react';
import battleService, { Battle } from '../../services/battleService';
import { profileService, UserProfile } from '../../services/profileService';
import BattleResultsModal from '../battle/BattleResultsModal';
import { useNavigate } from 'react-router-dom';

const BattleHistory: React.FC = () => {
  const [battles, setBattles] = useState<Battle[]>([]);
  const [selectedBattle, setSelectedBattle] = useState<Battle | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [user, battlesData, board] = await Promise.all([
          profileService.getCurrentUser(),
          battleService.getMyBattles(),
          battleService.getLeaderboard(100).catch(() => []),
        ]);
        const myEntry = (board || []).find((e) => String(e.userId) === String(user.id));
        if (myEntry && user.stats) {
          user.stats.rank = myEntry.rank;
          user.stats.score = myEntry.score;
        }
        setCurrentUser(user);
        const sorted = (battlesData || []).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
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
    if (battle.battleType === 'SELF') {
      return battle.winnerId ? 'Solved' : 'Unsolved';
    }
    if (!battle.winnerId) return 'Draw';
    return battle.winnerId === Number(currentUser?.id) ? 'Victory' : 'Defeat';
  };

  const getResultStyle = (result: string): React.CSSProperties => {
    switch (result) {
      case 'Victory':
      case 'Solved':
        return { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' };
      case 'Defeat':
      case 'Unsolved':
        return { background: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3' };
      case 'Draw':
        return { background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' };
      default:
        return { background: '#f4f4f5', color: '#52525b', border: '1px solid #e4e4e7' };
    }
  };

  const getScoreChange = (battle: Battle) => {
    const isChallenger = Number(currentUser?.id) === battle.challengerId;
    return isChallenger ? (battle.challengerScoreChange ?? 0) : (battle.opponentScoreChange ?? 0);
  };

  const getSubmissionsLabel = (battle: Battle) => {
    if (battle.battleType === 'SELF') {
      return `${battle.challengerSubmissionCount ?? 0}`;
    }
    const isChallenger = Number(currentUser?.id) === battle.challengerId;
    const mine = isChallenger
      ? (battle.challengerSubmissionCount ?? 0)
      : (battle.opponentSubmissionCount ?? 0);
    const theirs = isChallenger
      ? (battle.opponentSubmissionCount ?? 0)
      : (battle.challengerSubmissionCount ?? 0);
    return `${mine} vs ${theirs}`;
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: '#111827' }}>
            Battle History
          </h2>
          {currentUser?.stats && (
            <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: '#52525b' }}>
              Current Score:{' '}
              <strong
                style={{
                  color: (currentUser.stats.score ?? 0) < 0 ? '#be123c' : '#09090b',
                }}
              >
                {currentUser.stats.score ?? 0} pts
              </strong>{' '}
              {currentUser.stats.rank ? `· Rank #${currentUser.stats.rank} ` : ''}·{' '}
              <span style={{ color: '#047857', fontWeight: 700 }}>{currentUser.stats.battleWins ?? 0}W</span> /{' '}
              <span style={{ color: '#be123c', fontWeight: 700 }}>{currentUser.stats.battleLosses ?? 0}L</span> /{' '}
              <span style={{ color: '#b45309', fontWeight: 700 }}>{currentUser.stats.battleDraws ?? 0}D</span>
            </p>
          )}
        </div>
        <button
          onClick={() => navigate('/leaderboard')}
          style={{
            padding: '8px 16px',
            background: '#111111',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          View Leaderboard
        </button>
      </div>

      {battles.length === 0 ? (
        <div
          style={{
            padding: '40px',
            textAlign: 'center',
            background: '#f9fafb',
            borderRadius: '12px',
            color: '#6b7280',
          }}
        >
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
              fontWeight: 600,
            }}
          >
            Go to Battles
          </button>
        </div>
      ) : (
        <div
          style={{
            overflowX: 'auto',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ padding: '14px 16px', fontWeight: 600, color: '#374151', fontSize: '0.82rem' }}>
                  Problem
                </th>
                <th style={{ padding: '14px 16px', fontWeight: 600, color: '#374151', fontSize: '0.82rem' }}>
                  Mode / Opponent
                </th>
                <th style={{ padding: '14px 16px', fontWeight: 600, color: '#374151', fontSize: '0.82rem' }}>
                  Submissions
                </th>
                <th style={{ padding: '14px 16px', fontWeight: 600, color: '#374151', fontSize: '0.82rem' }}>
                  Score
                </th>
                <th style={{ padding: '14px 16px', fontWeight: 600, color: '#374151', fontSize: '0.82rem' }}>
                  Result
                </th>
                <th style={{ padding: '14px 16px', fontWeight: 600, color: '#374151', fontSize: '0.82rem' }}>
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {battles.map((battle) => {
                const result = getResult(battle);
                const scoreDelta = getScoreChange(battle);
                const otherPlayer =
                  Number(currentUser?.id) === battle.challengerId
                    ? battle.opponentUsername
                    : battle.challengerUsername;
                return (
                  <tr
                    key={battle.battleId}
                    onClick={() => battle.status === 'COMPLETED' && setSelectedBattle(battle)}
                    style={{
                      borderBottom: '1px solid #f3f4f6',
                      cursor: battle.status === 'COMPLETED' ? 'pointer' : 'default',
                    }}
                  >
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827' }}>
                      <div>{battle.problemTitle}</div>
                      {battle.winReason && (
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 400, marginTop: '2px' }}>
                          {battle.winReason}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#4b5563', fontSize: '0.875rem' }}>
                      {battle.battleType === 'SELF'
                        ? 'Self'
                        : `vs @${otherPlayer || 'opponent'}`}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151', fontWeight: 600, fontSize: '0.85rem' }}>
                      {battle.status === 'COMPLETED' ? getSubmissionsLabel(battle) : '—'}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.85rem',
                        color:
                          scoreDelta > 0 ? '#047857' : scoreDelta < 0 ? '#be123c' : '#71717a',
                      }}
                    >
                      {battle.status === 'COMPLETED'
                        ? `${scoreDelta > 0 ? '+' : ''}${scoreDelta} pts`
                        : '—'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          ...getResultStyle(result),
                          fontWeight: 700,
                          fontFamily: 'var(--font-mono)',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                        }}
                      >
                        {result}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#6b7280', fontSize: '0.82rem' }}>
                      {new Date(battle.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedBattle && currentUser && (
        <BattleResultsModal
          battle={selectedBattle}
          currentUserId={Number(currentUser.id)}
          onClose={() => setSelectedBattle(null)}
        />
      )}
    </div>
  );
};

export default BattleHistory;
