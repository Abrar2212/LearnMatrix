import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import battleService, { Battle, getBattleScoreStakes, notifyScoreUpdated } from '../../services/battleService';
import { profileService } from '../../services/profileService';
import BattleResultsModal from '../../components/battle/BattleResultsModal';
import Footer from '../home/footer/footer';
import './BattleArena.css';

const BattleArena: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [battle, setBattle] = useState<Battle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [waitingMessage, setWaitingMessage] = useState('Waiting for opponent to join...');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [hasJoined, setHasJoined] = useState(false);
  const [bothPlayersReady, setBothPlayersReady] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [surrendered, setSurrendered] = useState(false);
  const pollingIntervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const redirectInitiated = useRef<boolean>(false);

  useEffect(() => {
    if (!id) {
      setError('Battle ID is required');
      setLoading(false);
      return;
    }

    // Get current user first
    const initBattle = async () => {
      try {
        const userData = await profileService.getCurrentUser();
        const userId = Number(userData.id);
        setCurrentUserId(userId);
        await loadBattle(Number(id), userId);
      } catch (err: any) {
        console.error('Failed to initialize:', err);
        setError(`Failed to load battle: ${err?.message || 'Unknown error'}`);
        setLoading(false);
      }
    };

    initBattle();

    // Cleanup on unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [id]);

  const loadBattle = async (battleId: number, userId: number) => {
    try {
      console.log('Loading battle:', battleId, 'for user:', userId);
      const battleData = await battleService.getBattle(battleId);
      console.log('Battle data loaded:', battleData);
      setBattle(battleData);
      setLoading(false);

      // Mark current player as joined in the backend
      if (!hasJoined) {
        try {
          await battleService.joinArena(battleId);
          console.log('Marked player as joined in arena');
          setHasJoined(true);
        } catch (joinErr) {
          console.error('Failed to mark as joined:', joinErr);
        }
      }

      // Check battle status and handle accordingly
      if (battleData.status === 'PENDING') {
        // Battle not accepted yet, wait for opponent to accept
        setWaitingMessage('Waiting for opponent to accept the battle invitation...');
        startPollingBattleStatus(battleId, userId);
      } else if (battleData.status === 'ACTIVE') {
        // Battle is active, now check if both players are in arena
        const challenger = battleData.challengerId;
        const opponent = battleData.opponentId;

        if (opponent && challenger) {
          // Start polling to check if both players have joined arena
          startPollingBattleStatus(battleId, userId, challenger, opponent);
        } else {
          setError('Battle configuration error: Missing player IDs');
        }
      } else if (battleData.status === 'COMPLETED') {
        // Battle is completed, show results
        setWaitingMessage('Battle has ended. Redirecting to results...');
        setTimeout(() => navigate('/battles'), 2000);
      } else if (battleData.status === 'CANCELLED') {
        setError('This battle has been cancelled');
      }
    } catch (err: any) {
      console.error('Failed to load battle:', err);
      console.error('Error details:', err?.response?.data || err?.message);
      setError(`Battle information not found: ${err?.response?.data?.message || err?.message || 'Unknown error'}`);
      setLoading(false);
    }
  };

  const startPollingBattleStatus = (battleId: number, userId: number, challengerId?: number, opponentId?: number) => {
    // Poll every 1.5 seconds for battle status changes
    pollingIntervalRef.current = window.setInterval(async () => {
      try {
        const updatedBattle = await battleService.getBattle(battleId);
        setBattle(updatedBattle);

        if (updatedBattle.status === 'ACTIVE' && challengerId && opponentId) {
          // Check if both players have joined the arena using backend data
          const challengerJoined = updatedBattle.challengerInArena;
          const opponentJoined = updatedBattle.opponentInArena;

          console.log('Polling status - Challenger:', challengerJoined, 'Opponent:', opponentJoined);

          if (challengerJoined && opponentJoined) {
            // Both players are in arena!
            if (!redirectInitiated.current) {
              redirectInitiated.current = true;
              setBothPlayersReady(true);
              if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
              }
              setWaitingMessage('Both players ready! Starting battle...');
              console.log('Both players ready, redirecting in 2 seconds...');
              setTimeout(() => {
                console.log('Executing redirect to problem');
                redirectToProblem(updatedBattle);
              }, 2000);
            }
          } else {
            // Still waiting for the other player
            const isChallenger = userId === challengerId;
            if (isChallenger && !opponentJoined) {
              setWaitingMessage('Waiting for opponent to join the arena...');
            } else if (!isChallenger && !challengerJoined) {
              setWaitingMessage('Waiting for challenger to join the arena...');
            }
          }
        } else if (updatedBattle.status === 'COMPLETED') {
          // Battle has ended - show results modal
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
          notifyScoreUpdated();
          setBattle(updatedBattle);
          setShowResults(true);
        } else if (updatedBattle.status === 'ACTIVE' && !challengerId) {
          // Battle just became active (opponent accepted)
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
          // Reload with proper player IDs
          window.location.reload();
        } else if (updatedBattle.status === 'CANCELLED') {
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
          setError('The battle has been cancelled');
        }
      } catch (err) {
        console.error('Error polling battle status:', err);
      }
    }, 1500);

    // Set timeout to stop polling after 5 minutes
    timeoutRef.current = window.setTimeout(() => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      setWaitingMessage('Timeout: Other player did not join. You can cancel this battle.');
    }, 5 * 60 * 1000); // 5 minutes
  };

  const redirectToProblem = (battleData: Battle) => {
    // Set localStorage for battle mode
    localStorage.setItem('battleMode', 'true');
    localStorage.setItem('battleId', String(battleData.battleId));
    localStorage.setItem('timeLimit', String(battleData.timeLimit));
    localStorage.setItem('startTime', battleData.startTime || new Date().toISOString());

    // Redirect to the problem in battle mode
    navigate(`/online-judge/problems/battle/${battleData.problemSlug}?battleId=${battleData.battleId}`);
  };

  const handleCancelBattle = async () => {
    if (!battle) return;

    const confirmed = window.confirm('Are you sure you want to cancel this battle?');
    if (!confirmed) return;

    try {
      await battleService.cancelBattle(battle.battleId);
      navigate('/battles');
    } catch (err) {
      console.error('Failed to cancel battle:', err);
      setError('Failed to cancel battle');
    }
  };

  const handleSurrender = async () => {
    if (!battle || !currentUserId) return;

    const confirmed = window.confirm('Are you sure you want to surrender? You will lose XP and your opponent will win.');
    if (!confirmed) return;

    try {
      setSurrendered(true);
      await battleService.surrenderBattle(battle.battleId);
      // Polling will detect the COMPLETED status and show results
    } catch (err) {
      console.error('Failed to surrender:', err);
      setError('Failed to surrender battle');
      setSurrendered(false);
    }
  };

  const handleGoBack = () => {
    navigate('/battles');
  };

  if (loading) {
    return (
      <div className="battle-arena-container">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading battle...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="battle-arena-container">
        <div className="error-message">
          <i className="fas fa-exclamation-triangle"></i>
          <p>{error}</p>
          <button onClick={handleGoBack} className="btn-primary">
            Back to Battles
          </button>
        </div>
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="battle-arena-container">
        <div className="error-message">
          <p>Battle not found</p>
          <button onClick={handleGoBack} className="btn-primary">
            Back to Battles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="battle-arena-container">
      <div className="battle-waiting-room">
        <div className="battle-header">
          <h1>
            <i className="fas fa-bolt" aria-hidden="true"></i> Battle Arena
          </h1>
          <div className="battle-info">
            <h2>{battle.problemTitle}</h2>
            <p className="battle-type">{battle.battleType} Battle</p>
          </div>
        </div>

        <div className="participants">
          <div className="participant challenger">
            <div className="participant-avatar">
              <i className="fas fa-user-circle"></i>
            </div>
            <div className="participant-info">
              <h3>{battle.challengerUsername}</h3>
              <span className="badge challenger-badge">
                Challenger · {battle.challengerCurrentScore ?? 0} pts
              </span>
            </div>
            <div className={`status-indicator ${currentUserId === battle.challengerId || bothPlayersReady ? 'ready' : 'waiting'}`}>
              {currentUserId === battle.challengerId || bothPlayersReady ? (
                <i className="fas fa-check-circle"></i>
              ) : (
                <i className="fas fa-hourglass-half"></i>
              )}
            </div>
          </div>

          <div className="vs-divider">
            <span>VS</span>
          </div>

          <div className={`participant opponent ${(battle.opponentId && (currentUserId === battle.opponentId || bothPlayersReady)) ? 'ready' : 'waiting'}`}>
            <div className="participant-avatar">
              {battle.opponentUsername ? (
                <i className="fas fa-user-circle"></i>
              ) : (
                <i className="fas fa-user-slash"></i>
              )}
            </div>
            <div className="participant-info">
              <h3>{battle.opponentUsername || 'Waiting...'}</h3>
              <span className="badge opponent-badge">
                Opponent{battle.opponentUsername ? ` · ${battle.opponentCurrentScore ?? 0} pts` : ''}
              </span>
            </div>
            <div className={`status-indicator ${battle.opponentId && (currentUserId === battle.opponentId || bothPlayersReady) ? 'ready' : 'waiting'}`}>
              {battle.opponentId && (currentUserId === battle.opponentId || bothPlayersReady) ? (
                <i className="fas fa-check-circle"></i>
              ) : (
                <i className="fas fa-hourglass-half"></i>
              )}
            </div>
          </div>
        </div>

        <div className="waiting-status">
          <div className="waiting-animation">
            {!bothPlayersReady && (
              <div className="spinner-border"></div>
            )}
            {bothPlayersReady && (
              <i className="fas fa-rocket launch-icon"></i>
            )}
          </div>
          <p className="waiting-text">{waitingMessage}</p>
          {battle.status === 'ACTIVE' && !bothPlayersReady && (
            <p className="sub-waiting-text">Please wait while the other player joins...</p>
          )}

          {battle.status === 'PENDING' && (() => {
            const stakes = getBattleScoreStakes(battle.problemDifficulty, battle.battleType);
            return (
              <div className="battle-details">
                <div className="detail-item">
                  <i className="fas fa-clock"></i>
                  <span>Time Limit: {battle.timeLimit} minutes</span>
                </div>
                <div className="detail-item">
                  <i className="fas fa-trophy"></i>
                  <span>
                    Win: +{stakes.win} pts · Loss: {stakes.loss} pts
                  </span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="battle-actions">
          {battle.status === 'PENDING' && (
            <button onClick={handleCancelBattle} className="btn-cancel">
              <i className="fas fa-times"></i> Cancel Battle
            </button>
          )}
          {battle.status === 'ACTIVE' && bothPlayersReady && (
            <button onClick={handleSurrender} className="btn-surrender">
              <i className="fas fa-flag"></i> Surrender Battle
            </button>
          )}
          <button onClick={handleGoBack} className="btn-secondary">
            <i className="fas fa-arrow-left"></i> Back to Battles
          </button>
        </div>
      </div>

      {showResults && battle && currentUserId && (
        <BattleResultsModal
          battle={battle}
          currentUserId={currentUserId}
          onClose={() => navigate('/battles')}
          surrendered={surrendered}
        />
      )}
      <Footer />
    </div>
  );
};

export default BattleArena;
