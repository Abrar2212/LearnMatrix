import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import battleService, { BattleStats, LeaderboardEntry } from '../../services/battleService';
import Footer from '../home/footer/footer';
import './Leaderboard.css';

const Leaderboard: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myStats, setMyStats] = useState<BattleStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [board, stats] = await Promise.all([
          battleService.getLeaderboard(100),
          battleService.getMyBattleStats().catch(() => null),
        ]);
        const list = board || [];
        setEntries(list);
        if (stats) {
          const myRow = list.find((e) => e.userId === stats.userId);
          setMyStats(myRow ? { ...stats, rank: myRow.rank, score: myRow.score } : stats);
        } else {
          setMyStats(null);
        }
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const topThree = entries.slice(0, 3);

  const getAvatar = (entry: LeaderboardEntry) =>
    entry.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.username}`;

  return (
    <div className="leaderboard-page-wrapper">
      <div className="leaderboard-page">
        <div className="leaderboard-header">
          <div>
            <h1 className="leaderboard-title">Battle Leaderboard</h1>
            <p className="leaderboard-subtitle">
              Compete in code battles to earn score points and climb the global rankings.
            </p>
          </div>
          <div className="leaderboard-actions">
            <button onClick={() => navigate('/battles')} className="lb-btn-secondary">
              <i className="fas fa-bolt" aria-hidden="true"></i> My Battles
            </button>
            <button onClick={() => navigate('/battles/create')} className="lb-btn-primary">
              <i className="fas fa-plus" aria-hidden="true"></i> Start Battle
            </button>
          </div>
        </div>

        {myStats && (
          <div className="my-score-banner">
            <div className="my-score-main">
              <span className="my-rank-pill">Rank #{myStats.rank}</span>
              <div>
                <h3>Your Battle Score: {myStats.score} pts</h3>
                <p>
                  {myStats.totalBattles} battles played · {myStats.wins}W / {myStats.losses}L / {myStats.draws}D ·{' '}
                  {myStats.winRate.toFixed(1)}% win rate
                </p>
              </div>
            </div>
            <div className="scoring-quick-guide">
              <span><strong>Win:</strong> +25 / +40 / +60 pts</span>
              <span><strong>Loss:</strong> -15 / -20 / -25 pts</span>
              <span><strong>Draw Tie-Breakers:</strong> Test Score → Fewer Submissions → Runtime → Memory</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="leaderboard-loading">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Loading leaderboard...</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="leaderboard-empty">
            <i className="fas fa-trophy"></i>
            <p>No players ranked yet. Be the first to win a battle!</p>
            <button onClick={() => navigate('/battles/create')} className="lb-btn-primary">
              Create Battle
            </button>
          </div>
        ) : (
          <>
            {topThree.length > 0 && (
              <div className="podium-grid">
                {topThree.map((entry) => (
                  <div
                    key={entry.userId}
                    className={`podium-card rank-${entry.rank} ${
                      myStats?.userId === entry.userId ? 'is-me' : ''
                    }`}
                    onClick={() => navigate(`/profile?userId=${entry.userId}`)}
                  >
                    <div className="podium-medal">
                      <i
                        className={`fas ${entry.rank === 1 ? 'fa-crown' : 'fa-medal'}`}
                        aria-hidden="true"
                      ></i>{' '}
                      RANK #{entry.rank}
                    </div>
                    <img src={getAvatar(entry)} alt={entry.username} className="podium-avatar" />
                    <h3 className="podium-name">{entry.fullName || entry.username}</h3>
                    <span className="podium-username">@{entry.username}</span>
                    <div className="podium-score">{entry.score} pts</div>
                    <div className="podium-record">
                      <span className="win-count">{entry.wins}W</span>
                      <span className="loss-count">{entry.losses}L</span>
                      <span className="draw-count">{entry.draws}D</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="leaderboard-table-card">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Coder</th>
                    <th>Score</th>
                    <th>Battles</th>
                    <th>W / L / D</th>
                    <th>Win Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => {
                    const isMe = myStats?.userId === entry.userId;
                    return (
                      <tr
                        key={entry.userId}
                        className={isMe ? 'current-user-row' : ''}
                        onClick={() => navigate(`/profile?userId=${entry.userId}`)}
                      >
                        <td className="rank-cell">
                          <span className={`rank-badge rank-badge-${entry.rank <= 3 ? entry.rank : 'other'}`}>
                            #{entry.rank}
                          </span>
                        </td>
                        <td>
                          <div className="player-cell">
                            <img src={getAvatar(entry)} alt={entry.username} className="player-avatar" />
                            <div>
                              <div className="player-name">
                                {entry.fullName || entry.username}
                                {isMe && <span className="you-tag">YOU</span>}
                              </div>
                              <div className="player-handle">@{entry.username}</div>
                            </div>
                          </div>
                        </td>
                        <td className="score-cell">{entry.score} pts</td>
                        <td>{entry.totalBattles}</td>
                        <td>
                          <div className="wld-pills">
                            <span className="w-pill">{entry.wins}W</span>
                            <span className="l-pill">{entry.losses}L</span>
                            <span className="d-pill">{entry.draws}D</span>
                          </div>
                        </td>
                        <td>{entry.winRate.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Leaderboard;
