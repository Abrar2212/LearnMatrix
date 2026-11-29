import React from 'react';
import { Battle } from '../../services/battleService';
import Modal from '../common/Modal';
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
  surrendered = false,
}) => {
  const isSelfBattle = battle.battleType === 'SELF' || !battle.opponentId;
  const isChallenger = currentUserId === battle.challengerId;
  const isDraw = !isSelfBattle && !battle.winnerId;
  const isWinner = !!battle.winnerId && battle.winnerId === currentUserId;

  const scoreChange = isChallenger
    ? (battle.challengerScoreChange ?? 0)
    : (battle.opponentScoreChange ?? 0);

  const xpChange = isChallenger
    ? (battle.challengerXpEarned ?? 0)
    : (battle.opponentXpEarned ?? 0);

  const headerVariant = isDraw
    ? 'draw'
    : isWinner
      ? 'winner'
      : 'loser';

  const headerTitle = isSelfBattle
    ? (isWinner ? 'Solved!' : 'Time Up / Unsolved')
    : isDraw
      ? 'Draw!'
      : isWinner
        ? 'Victory!'
        : 'Defeat';

  const headerIcon = isDraw ? (
    <i className="fas fa-handshake"></i>
  ) : isWinner ? (
    <i className="fas fa-trophy"></i>
  ) : (
    <i className="fas fa-shield-halved"></i>
  );

  const formatScoreDelta = (val?: number) => {
    const num = val ?? 0;
    return `${num > 0 ? '+' : ''}${num} pts`;
  };

  const formatTestCases = (passed?: number, total?: number, bestScore?: number) => {
    const scorePct = bestScore !== undefined ? `${Math.round(bestScore)}%` : '0%';
    if (total && total > 0) {
      return `${passed ?? 0}/${total} (${scorePct})`;
    }
    return scorePct;
  };

  const durationText =
    battle.startTime && battle.endTime
      ? (() => {
          const secs = Math.max(
            0,
            Math.round(
              (new Date(battle.endTime).getTime() - new Date(battle.startTime).getTime()) / 1000
            )
          );
          const mins = Math.floor(secs / 60);
          const remSecs = secs % 60;
          return mins > 0 ? `${mins}m ${remSecs}s` : `${remSecs}s`;
        })()
      : 'N/A';

  const footer = (
    <button onClick={onClose} className="btn-primary">
      Close
    </button>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="medium"
      className="battle-results-modal"
      footer={footer}
      showCloseButton={false}
    >
      <div className={`battle-results-header ${headerVariant}`}>
        <div className="result-icon">{headerIcon}</div>
        <h2>{headerTitle}</h2>
      </div>

      <div className="battle-results-content">
        <div className="result-message">
          {surrendered ? (
            <p className="surrender-text">
              {isWinner ? 'Your opponent surrendered the battle!' : 'You surrendered the battle.'}
            </p>
          ) : isDraw ? (
            <p className="winner-announcement">The battle ended in a draw!</p>
          ) : isSelfBattle ? (
            <p className="winner-announcement">
              {isWinner ? 'You conquered the solo challenge!' : 'Challenge ended without a full solution.'}
            </p>
          ) : (
            <p className="winner-announcement">
              <strong>{battle.winnerUsername || 'Winner'}</strong> won the battle!
            </p>
          )}
          {battle.winReason && <p className="winner-detail">{battle.winReason}</p>}
        </div>

        <div className="reward-badges-row">
          <div className={`reward-card ${scoreChange > 0 ? 'gain' : scoreChange < 0 ? 'loss' : 'neutral'}`}>
            <span className="reward-label">Battle Score</span>
            <span className="reward-value">{formatScoreDelta(scoreChange)}</span>
          </div>
          <div className={`reward-card ${xpChange > 0 ? 'gain' : xpChange < 0 ? 'loss' : 'neutral'}`}>
            <span className="reward-label">XP Change</span>
            <span className="reward-value">
              {xpChange > 0 ? '+' : ''}
              {xpChange} XP
            </span>
          </div>
        </div>

        <div className="battle-stats">
          <div className="stat-item">
            <span className="stat-label">Problem</span>
            <span className="stat-value">
              {battle.problemTitle}
              {battle.problemDifficulty ? ` (${battle.problemDifficulty})` : ''}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Mode</span>
            <span className="stat-value">{battle.battleType}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Duration</span>
            <span className="stat-value">{durationText}</span>
          </div>
        </div>

        {isSelfBattle ? (
          <div className="battle-stats">
            <div className="stat-item">
              <span className="stat-label">Submissions Made</span>
              <span className="stat-value">{battle.challengerSubmissionCount ?? 0}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Best Test Score</span>
              <span className="stat-value">
                {formatTestCases(
                  battle.challengerTestsPassed,
                  battle.totalTestCases,
                  battle.challengerBestScore
                )}
              </span>
            </div>
            {battle.challengerExecutionTime != null && (
              <div className="stat-item">
                <span className="stat-label">Best Runtime / Memory</span>
                <span className="stat-value">
                  {battle.challengerExecutionTime} ms
                  {battle.challengerMemoryUsed != null ? ` · ${battle.challengerMemoryUsed} KB` : ''}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="comparison-table-wrap">
            <div className="comparison-title">Head-to-Head & Tie-Breaker Breakdown</div>
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>{battle.challengerUsername}</th>
                  <th>{battle.opponentUsername || 'Opponent'}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Score Change</td>
                  <td
                    className={
                      (battle.challengerScoreChange ?? 0) > 0
                        ? 'val-pos'
                        : (battle.challengerScoreChange ?? 0) < 0
                          ? 'val-neg'
                          : ''
                    }
                  >
                    {formatScoreDelta(battle.challengerScoreChange)}
                  </td>
                  <td
                    className={
                      (battle.opponentScoreChange ?? 0) > 0
                        ? 'val-pos'
                        : (battle.opponentScoreChange ?? 0) < 0
                          ? 'val-neg'
                          : ''
                    }
                  >
                    {formatScoreDelta(battle.opponentScoreChange)}
                  </td>
                </tr>
                <tr>
                  <td>Submissions</td>
                  <td>{battle.challengerSubmissionCount ?? 0}</td>
                  <td>{battle.opponentSubmissionCount ?? 0}</td>
                </tr>
                <tr>
                  <td>Best Test Score</td>
                  <td>
                    {formatTestCases(
                      battle.challengerTestsPassed,
                      battle.totalTestCases,
                      battle.challengerBestScore
                    )}
                  </td>
                  <td>
                    {formatTestCases(
                      battle.opponentTestsPassed,
                      battle.totalTestCases,
                      battle.opponentBestScore
                    )}
                  </td>
                </tr>
                <tr>
                  <td>Runtime</td>
                  <td>
                    {battle.challengerExecutionTime != null
                      ? `${battle.challengerExecutionTime} ms`
                      : '—'}
                  </td>
                  <td>
                    {battle.opponentExecutionTime != null
                      ? `${battle.opponentExecutionTime} ms`
                      : '—'}
                  </td>
                </tr>
                <tr>
                  <td>Memory</td>
                  <td>
                    {battle.challengerMemoryUsed != null
                      ? `${battle.challengerMemoryUsed} KB`
                      : '—'}
                  </td>
                  <td>
                    {battle.opponentMemoryUsed != null
                      ? `${battle.opponentMemoryUsed} KB`
                      : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default BattleResultsModal;
