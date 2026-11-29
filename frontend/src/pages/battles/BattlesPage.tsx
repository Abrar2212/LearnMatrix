import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import battleService, { Battle } from '../../services/battleService';
import { profileService } from '../../services/profileService';
import './BattlesPage.css';

const BattlesPage: React.FC = () => {
  const [battles, setBattles] = useState<Battle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') === 'all' ? 'all' : 'active';
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'pending'>(defaultTab === 'all' ? 'all' : 'active');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const me = await profileService.getCurrentUser();
        setCurrentUserId(me.id);
      } catch (err) {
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
      let data: Battle[] = [];
      if (activeTab === 'active') data = await battleService.getActiveBattles();
      else data = await battleService.getMyBattles();
      setBattles(data || []);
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
      // Navigate to Battle Arena waiting room instead of directly to problem
      navigate(`/battles/${battle.battleId}`);
    }
  };

  // Soft status pill classes, styled in BattlesPage.css
  const getStatusColor = (status: string) => `status-${status.toLowerCase()}`;

  // Font Awesome icon per battle type
  const getBattleTypeIcon = (type: string) => {
    switch (type) {
      case 'SELF': return 'fa-bullseye';
      case 'FRIEND': return 'fa-user-group';
      case 'RANDOM': return 'fa-shuffle';
      default: return 'fa-bolt';
    }
  };

  return (
    <div className="min-h-screen">
      <div className="battles-page">
        <div className="battles-header">
          <div>
            <h1 className="battles-title">My Battles</h1>
            <p className="battles-subtitle">Race a friend or the clock to solve a problem first.</p>
          </div>
          <button onClick={handleCreateBattle} className="create-battle-btn">
            <i className="fas fa-plus" aria-hidden="true"></i> Create Battle
          </button>
        </div>

        <div className="battles-tabs">
          <button className={`tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>Active Battles</button>
          <button className={`tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>Pending</button>
          <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Battles</button>
        </div>

        {loading ? (
          <div className="loading">Loading battles...</div>
        ) : activeTab === 'pending' && battles.some(b => b.status === 'PENDING') ? (
          <div className="battles-grid">
            {battles.filter(b => b.status === 'PENDING').map((b) => (
              <div key={b.battleId} className="pending-card">
                <div className="card-header">
                  <div className="card-type"><i className={`fas ${getBattleTypeIcon(b.battleType)}`} aria-hidden="true"></i> {b.battleType}</div>
                  <div className="card-badge">PENDING</div>
                </div>

                <div className="card-body">
                  <h3 className="card-title">{b.problemTitle}</h3>
                  <div className="card-row"><span className="label">Challenger</span><span className="value">{b.challengerUsername}</span></div>
                  <div className="card-row"><span className="label">Opponent</span><span className="value">{b.opponentUsername || '—'}</span></div>
                  <div className="card-row"><span className="label">Time Limit</span><span className="value">{b.timeLimit} minutes</span></div>
                </div>

                <div className="card-footer">
                  {currentUserId && currentUserId === String(b.challengerId) && (
                    <button className="cancel-btn" onClick={async () => { await battleService.cancelBattle(b.battleId); loadBattles(); }}>Cancel</button>
                  )}

                  {currentUserId && currentUserId === String(b.opponentId) && (
                    <div className="opponent-actions">
                      <button className="submit-btn" onClick={async () => { 
                        await battleService.acceptBattle(b.battleId); 
                        navigate(`/battles/${b.battleId}`);
                      }}>Accept</button>
                      <button className="cancel-btn" onClick={async () => { await battleService.cancelBattle(b.battleId); loadBattles(); }}>Decline</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : battles.length === 0 || activeTab === 'pending' ? (
          <div className="no-battles">
            <span className="no-battles-icon"><i className="fas fa-bolt" aria-hidden="true"></i></span>
            <p>No battles here yet</p>
            <button onClick={handleCreateBattle} className="create-first-battle">Create Your First Battle</button>
          </div>
        ) : (
          <div className="battles-grid">
            {battles.map((battle) => (
              <div key={battle.battleId} className="battle-card">
                <div className="battle-card-header">
                  <span className="battle-type"><i className={`fas ${getBattleTypeIcon(battle.battleType)}`} aria-hidden="true"></i> {battle.battleType}</span>
                  <span className={`battle-status ${getStatusColor(battle.status)}`}>{battle.status}</span>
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
                        <span className={`value ${battle.winnerUsername ? 'winner' : 'failed'}`}>
                          {battle.battleType === 'SELF' ? (battle.winnerUsername ? 'Solved' : 'Not solved') : (battle.winnerUsername || 'Draw')}
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="label">XP Earned</span>
                        <span className={`value ${
                          (() => {
                            const userXp = currentUserId === String(battle.challengerId) 
                              ? battle.challengerXpEarned 
                              : battle.opponentXpEarned;
                            return userXp >= 0 ? 'xp' : 'xp-penalty';
                          })()
                        }`}>
                          {(() => {
                            const userXp = currentUserId === String(battle.challengerId) 
                              ? battle.challengerXpEarned 
                              : battle.opponentXpEarned;
                            return userXp > 0 ? `+${userXp}` : userXp;
                          })()}
                        </span>
                      </div>
                    </>
                  )}

                </div>

                {battle.status === 'ACTIVE' && (
                  <button onClick={() => handleJoinBattle(battle)} className="join-battle-btn">Join Battle</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BattlesPage;
