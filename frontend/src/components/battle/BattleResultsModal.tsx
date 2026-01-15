import React from 'react';
import { Battle } from '../../services/battleService';
import './BattleResultsModal.css';

interface BattleResultsModalProps {
  battle: Battle;
  currentUserId: number;
  onClose: () => void;
  surrendered?: boolean;
}

const BattleResultsModal: React.FC<BattleResultsModalProps> = ({ 
  battle, 
  currentUserId, 
  onClose,
  surrendered = false 
}) => {
  const isWinner = battle.winnerId === currentUserId;
  const winnerUsername = battle.winnerUsername || 'Unknown';
  const loserUsername = battle.winnerId === battle.challengerId 
    ? battle.opponentUsername 
    : battle.challengerUsername;

  const xpChange = currentUserId === battle.challengerId 
    ? battle.challengerXpEarned 
    : battle.opponentXpEarned;

  return (
    <div className="battle-results-overlay">
      <div className="battle-results-modal">
        <div className={`battle-results-header ${isWinner ? 'winner' : 'loser'}`}>
          <div className="result-icon">
            {isWinner ? <i className="fas fa-trophy"></i> : <i className="fas fa-sad-tear"></i>}
          </div>
          <h2>{isWinner ? 'Victory!' : 'Defeat'}</h2>
        </div>

        <div className="battle-results-content">
          <div className="result-message">
            {surrendered ? (
              <>
                <p className="surrender-text">
                  {isWinner 
                    ? `${loserUsername} surrendered the battle!`
                    : 'You surrendered the battle'}
                </p>
              </>
            ) : (
              <>
                <p className="winner-announcement">
                  <strong>{winnerUsername}</strong> won the battle!
                </p>
                {battle.winnerId && (
                  <p className="winner-detail">
                    {isWinner 
                      ? 'You submitted the correct solution first!'
                      : `${winnerUsername} submitted the correct solution first!`}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="xp-section">
            <div className={`xp-change ${xpChange >= 0 ? 'positive' : 'negative'}`}>
              <span className="xp-label">XP Change:</span>
              <span className="xp-value">
                {xpChange >= 0 ? '+' : ''}{xpChange} XP
              </span>
            </div>
          </div>

          <div className="battle-stats">
            <div className="stat-item">
              <span className="stat-label">Problem:</span>
              <span className="stat-value">{battle.problemTitle}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Battle Type:</span>
              <span className="stat-value">{battle.battleType}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Duration:</span>
              <span className="stat-value">
                {battle.startTime && battle.endTime 
                  ? `${Math.round((new Date(battle.endTime).getTime() - new Date(battle.startTime).getTime()) / 1000 / 60)} minutes`
                  : 'N/A'}
              </span>
            </div>
          </div>

          <div className="scores-section">
            <div className="player-score">
              <h4>{battle.challengerUsername}</h4>
              <p className={battle.challengerXpEarned >= 0 ? 'positive' : 'negative'}>
                {battle.challengerXpEarned >= 0 ? '+' : ''}{battle.challengerXpEarned} XP
              </p>
            </div>
            <div className="vs-divider">VS</div>
            <div className="player-score">
              <h4>{battle.opponentUsername || 'Opponent'}</h4>
              <p className={battle.opponentXpEarned >= 0 ? 'positive' : 'negative'}>
                {battle.opponentXpEarned >= 0 ? '+' : ''}{battle.opponentXpEarned} XP
              </p>
            </div>
          </div>
        </div>

        <div className="battle-results-actions">
          <button onClick={onClose} className="btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BattleResultsModal;
