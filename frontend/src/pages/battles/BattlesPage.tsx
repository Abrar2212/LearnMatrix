import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import battleService, { Battle, BattleStats } from '../../services/battleService';
import { profileService } from '../../services/profileService';
import BattleResultsModal from '../../components/battle/BattleResultsModal';
import './BattlesPage.css';

const BattlesPage: React.FC = () => {
  const [battles, setBattles] = useState<Battle[]>([]);
  const [myStats, setMyStats] = useState<BattleStats | null>(null);
  const [selectedBattle, setSelectedBattle] = useState<Battle | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') === 'all' ? 'all' : 'active';
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'pending'>(
    defaultTab === 'all' ? 'all' : 'active'
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [me, stats] = await Promise.all([
          profileService.getCurrentUser(),
          battleService.getMyBattleStats().catch(() => null),
        ]);
        setCurrentUserId(me.id);
        setMyStats(stats);
      } catch {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    loadBattles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadBattles = async () => {
    try {
      setLoading(true);
      const [data, stats, board] = await Promise.all([
        activeTab === 'active'
          ? battleService.getActiveBattles()
          : battleService.getMyBattles(),
        battleService.getMyBattleStats().catch(() => null),
        battleService.getLeaderboard(100).catch(() => []),
      ]);
      setBattles(data || []);
      if (stats) {
        const myRow = (board || []).find((e) => e.userId === stats.userId);
        setMyStats(myRow ? { ...stats, rank: myRow.rank, score: myRow.score } : stats);
      }
    } catch (err) {
      console.error('Failed to load battles:', err);
      setBattles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBattle = () => navigate('/battles/create');

  const handleJoinBattle = (battle: Battle) => {
    if (battle.status === 'ACTIVE') {
      if (battle.battleType === 'SELF') {
        localStorage.setItem('battleMode', 'true');
        localStorage.setItem('battleId', String(battle.battleId));
        localStorage.setItem('timeLimit', String(battle.timeLimit));
        navigate(`/online-judge/problems/battle/${battle.problemSlug}?battleId=${battle.battleId}`);
      } else {
        navigate(`/battles/${battle.battleId}`);
      }
    }
  };

  const getStatusColor = (status: string) => `status-${status.toLowerCase()}`;

  const getBattleTypeIcon = (type: string) => {
    switch (type) {
      case 'SELF':
        return 'fa-bullseye';
      case 'FRIEND':
        return 'fa-user-group';
      case 'RANDOM':
        return 'fa-shuffle';
      default:
        return 'fa-bolt';
    }
  };

  const getUserScoreDelta = (battle: Battle) => {
    if (currentUserId === String(battle.challengerId)) {
      return battle.challengerScoreChange ?? 0;
    }
    return battle.opponentScoreChange ?? 0;
  };

  const getResultInfo = (battle: Battle) => {
    if (battle.battleType === 'SELF') {
      return battle.winnerId
        ? { text: 'Solved', cls: 'winner' }
        : { text: 'Not solved', cls: 'failed' };
    }
    if (!battle.winnerId) {
      return { text: 'Draw', cls: 'draw' };
    }
    const won = currentUserId && String(battle.winnerId) === currentUserId;
    return won
      ? { text: `Victory (${battle.winnerUsername})`, cls: 'winner' }
      : { text: `Defeat (${battle.winnerUsername} won)`, cls: 'failed' };
  };

  return (
    <div className="min-h-screen">
      <div className="battles-page">
        <div className="battles-header">
          <div>
            <h1 className="battles-title">My Battles</h1>
            <p className="battles-subtitle">
              Win battles to gain score points. Draws are resolved by test score, submission count, runtime, and memory.
            </p>
          </div>
          <div className="battles-header-actions">
            <button onClick={() => navigate('/leaderboard')} className="leaderboard-nav-btn">
              <i className="fas fa-trophy" aria-hidden="true"></i> Leaderboard
            </button>
            <button onClick={handleCreateBattle} className="create-battle-btn">
              <i className="fas fa-plus" aria-hidden="true"></i> Create Battle
            </button>
          </div>
        </div>

        {myStats && (
          <div className="battle-score-strip">
            <div className="score-stat-chip primary">
              <span className="chip-label">My Score</span>
              <span className="chip-value">{myStats.score} pts</span>
            </div>
            <div className="score-stat-chip">
              <span className="chip-label">Global Rank</span>
              <span className="chip-value">#{myStats.rank}</span>
            </div>
            <div className="score-stat-chip">
              <span className="chip-label">Wins / Losses / Draws</span>
              <span className="chip-value">
                <span className="text-win">{myStats.wins}W</span> ·{' '}
                <span className="text-loss">{myStats.losses}L</span> ·{' '}
                <span className="text-draw">{myStats.draws}D</span>
              </span>
            </div>
            <div className="score-stat-chip">
              <span className="chip-label">Win Rate</span>
              <span className="chip-value">{myStats.winRate.toFixed(1)}%</span>
            </div>
          </div>
        )}

        <div className="battles-tabs">
          <button
            className={`tab ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            Active Battles
          </button>
          <button
            className={`tab ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending
          </button>
          <button
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Battles
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading battles...</div>
        ) : activeTab === 'pending' && battles.some((b) => b.status === 'PENDING') ? (
          <div className="battles-grid">
            {battles
              .filter((b) => b.status === 'PENDING')
              .map((b) => (
                <div key={b.battleId} className="pending-card">
                  <div className="card-header">
                    <div className="card-type">
                      <i className={`fas ${getBattleTypeIcon(b.battleType)}`} aria-hidden="true"></i>{' '}
                      {b.battleType}
                    </div>
                    <div className="card-badge">PENDING</div>
                  </div>

                  <div className="card-body">
                    <h3 className="card-title">{b.problemTitle}</h3>
                    <div className="card-row">
                      <span className="label">Challenger</span>
                      <span className="value">
                        {b.challengerUsername} ({b.challengerCurrentScore ?? 0} pts)
                      </span>
                    </div>
                    <div className="card-row">
                      <span className="label">Opponent</span>
                      <span className="value">
                        {b.opponentUsername
                          ? `${b.opponentUsername} (${b.opponentCurrentScore ?? 0} pts)`
                          : '—'}
                      </span>
                    </div>
                    <div className="card-row">
                      <span className="label">Time Limit</span>
                      <span className="value">{b.timeLimit} minutes</span>
                    </div>
                  </div>

                  <div className="card-footer">
                    {currentUserId && currentUserId === String(b.challengerId) && (
                      <button
                        className="cancel-btn"
                        onClick={async () => {
                          await battleService.cancelBattle(b.battleId);
                          loadBattles();
                        }}
                      >
                        Cancel
                      </button>
                    )}

                    {currentUserId && currentUserId === String(b.opponentId) && (
                      <div className="opponent-actions">
                        <button
                          className="submit-btn"
                          onClick={async () => {
                            await battleService.acceptBattle(b.battleId);
                            navigate(`/battles/${b.battleId}`);
                          }}
                        >
                          Accept
                        </button>
                        <button
                          className="cancel-btn"
                          onClick={async () => {
                            await battleService.cancelBattle(b.battleId);
                            loadBattles();
                          }}
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        ) : battles.length === 0 || activeTab === 'pending' ? (
          <div className="no-battles">
            <span className="no-battles-icon">
              <i className="fas fa-bolt" aria-hidden="true"></i>
            </span>
            <p>No battles here yet</p>
            <button onClick={handleCreateBattle} className="create-first-battle">
              Create Your First Battle
            </button>
          </div>
        ) : (
          <div className="battles-grid">
            {battles.map((battle) => {
              const scoreDelta = getUserScoreDelta(battle);
              const resultInfo = getResultInfo(battle);
              return (
                <div key={battle.battleId} className="battle-card">
                  <div className="battle-card-header">
                    <span className="battle-type">
                      <i
                        className={`fas ${getBattleTypeIcon(battle.battleType)}`}
                        aria-hidden="true"
                      ></i>{' '}
                      {battle.battleType}
                      {battle.problemDifficulty ? ` · ${battle.problemDifficulty}` : ''}
                    </span>
                    <span className={`battle-status ${getStatusColor(battle.status)}`}>
                      {battle.status}
                    </span>
                  </div>

                  <h3 className="battle-problem-title">{battle.problemTitle}</h3>

                  <div className="battle-info">
                    <div className="info-row">
                      <span className="label">Challenger</span>
                      <span className="value">{battle.challengerUsername}</span>
                    </div>
                    {battle.opponentUsername && (
                      <div className="info-row">
                        <span className="label">Opponent</span>
                        <span className="value">{battle.opponentUsername}</span>
                      </div>
                    )}
                    <div className="info-row">
                      <span className="label">Time Limit</span>
                      <span className="value">{battle.timeLimit} minutes</span>
                    </div>
                    {battle.status === 'COMPLETED' && (
                      <>
                        <div className="info-row">
                          <span className="label">Result</span>
                          <span className={`value ${resultInfo.cls}`}>{resultInfo.text}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Score Change</span>
                          <span
                            className={`value ${
                              scoreDelta > 0 ? 'xp' : scoreDelta < 0 ? 'xp-penalty' : ''
                            }`}
                          >
                            {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts
                          </span>
                        </div>
                        <div className="info-row">
                          <span className="label">Submissions</span>
                          <span className="value">
                            {battle.battleType === 'SELF'
                              ? `${battle.challengerSubmissionCount ?? 0} attempt${
                                  (battle.challengerSubmissionCount ?? 0) === 1 ? '' : 's'
                                }`
                              : `${battle.challengerSubmissionCount ?? 0} vs ${
                                  battle.opponentSubmissionCount ?? 0
                                }`}
                          </span>
                        </div>
                        {battle.winReason && (
                          <div className="battle-win-reason">{battle.winReason}</div>
                        )}
                      </>
                    )}
                  </div>

                  {battle.status === 'ACTIVE' && (
                    <button onClick={() => handleJoinBattle(battle)} className="join-battle-btn">
                      Join Battle
                    </button>
                  )}

                  {battle.status === 'COMPLETED' && (
                    <button
                      onClick={() => setSelectedBattle(battle)}
                      className="view-breakdown-btn"
                    >
                      View Breakdown
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedBattle && (
        <BattleResultsModal
          battle={selectedBattle}
          currentUserId={Number(currentUserId || 0)}
          onClose={() => setSelectedBattle(null)}
        />
      )}
    </div>
  );
};

export default BattlesPage;
