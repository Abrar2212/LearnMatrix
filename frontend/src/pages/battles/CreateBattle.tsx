import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import battleService, { Battle, getBattleScoreStakes } from '../../services/battleService';
import { onlineJudgeService, Problem } from '../../services/onlineJudgeService';
import friendService, { Friend } from '../../services/friendService';
import { profileService } from '../../services/profileService';
import Modal from '../../components/common/Modal';
import Footer from '../home/footer/footer';
import './BattlesPage.css';
import './CreateBattle.css';

const CreateBattle: React.FC = () => {
  const [battleType, setBattleType] = useState<'SELF' | 'FRIEND'>('SELF');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<number | null>(null);
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [opponentId, setOpponentId] = useState<string>('');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendSearch, setFriendSearch] = useState<string>('');
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [loading, setLoading] = useState(false);
  const [pendingInvitations, setPendingInvitations] = useState<Battle[]>([]);
  const [loadingPending, setLoadingPending] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalMessage, setModalMessage] = useState<string>('');
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadProblems();
  }, []);

  useEffect(() => {
    if (battleType === 'FRIEND') {
      loadFriends();
    }
    // always refresh pending invitations when viewing the form
    loadPendingInvitations();
    // load current user id
    (async () => {
      try {
        const me = await profileService.getCurrentUser();
        setCurrentUserId(me.id);
      } catch (err) {
        console.error('Failed to load current user:', err);
      }
    })();
  }, [battleType]);

  const loadProblems = async () => {
    try {
      setLoadingProblems(true);
      const response = await onlineJudgeService.getProblems(0, 100);
      // Handle paginated response (response.content) or direct array
      const data = response.content || response;
      setProblems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load problems:', error);
      setProblems([]);
    } finally {
      setLoadingProblems(false);
    }
  };

  const handleCreateBattle = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProblem) {
      setModalMessage('Please select a problem');
      setShowModal(true);
      return;
    }

    if (battleType === 'FRIEND' && !opponentId) {
      setModalMessage('Please select an opponent for friend battle');
      setShowModal(true);
      return;
    }

    try {
      setLoading(true);
      const battle = await battleService.createBattle({
        problemId: selectedProblem,
        battleType,
        timeLimit,
        opponentId: battleType === 'FRIEND' ? (selectedFriend ? selectedFriend.userId : parseInt(opponentId)) : undefined,
      });

      // For SELF battles, start immediately and navigate to battle arena
      if (battleType === 'SELF') {
        await battleService.startBattle(battle.battleId);

        // Store battle info in localStorage
        localStorage.setItem('battleMode', 'true');
        localStorage.setItem('battleId', battle.battleId.toString());
        localStorage.setItem('timeLimit', timeLimit.toString());
        localStorage.setItem('startTime', new Date().toISOString());

        const problem = problems.find(p => p.problemId === selectedProblem);
        if (problem) {
          navigate(`/online-judge/problems/battle/${problem.slug}`);
        }
      } else {
        // For FRIEND battles, show popup and refresh pending list
        setModalMessage('Battle invitation sent!');
        setShowModal(true);
        await loadPendingInvitations();
      }
    } catch (error: any) {
      // Show detailed server error when available
      console.error('Failed to create battle:', error);
      const serverMessage = error?.response?.data || error?.message || 'Failed to create battle';
      const status = error?.response?.status;
      setModalMessage(status ? `Failed to create battle (${status}): ${JSON.stringify(serverMessage)}` : `Failed to create battle: ${JSON.stringify(serverMessage)}`);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingInvitations = async () => {
    try {
      setLoadingPending(true);
      const all = await battleService.getMyBattles();
      const pend = (all || []).filter((b: Battle) => b.battleType === 'FRIEND' && b.status === 'PENDING');
      setPendingInvitations(pend);
    } catch (err) {
      console.error('Failed to load pending invitations:', err);
      setPendingInvitations([]);
    } finally {
      setLoadingPending(false);
    }
  };

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const handleCancelBattle = async (battleId: number) => {
    try {
      await battleService.cancelBattle(battleId);
      setModalMessage('Invitation cancelled');
      setShowModal(true);
      await loadPendingInvitations();
    } catch (err) {
      console.error('Failed to cancel battle:', err);
      setModalMessage('Failed to cancel invitation');
      setShowModal(true);
    }
  };

  const handleAcceptBattle = async (battleId: number) => {
    try {
      await battleService.acceptBattle(battleId);
      setModalMessage('Invitation accepted');
      setShowModal(true);
      await loadPendingInvitations();
      // Optionally navigate to battles list or start
    } catch (err) {
      console.error('Failed to accept battle:', err);
      setModalMessage('Failed to accept invitation');
      setShowModal(true);
    }
  };

  const loadFriends = async () => {
    try {
      const data = await friendService.getFriends();
      setFriends(data || []);
    } catch (err) {
      console.error('Failed to load friends:', err);
      setFriends([]);
    }
  };

  // Filter problems based on search term
  const filteredProblems = problems.filter((problem) =>
    problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    problem.difficulty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <div className="create-battle-page">
        <div className="create-battle-container">
          <div className="create-battle-heading">
            <h1 className="create-battle-title">Create Battle</h1>
            <p className="create-battle-subtitle">Pick a problem and a time limit, then race yourself or a friend.</p>
          </div>

          <form onSubmit={handleCreateBattle} className="battle-form">
            {/* Battle Type Selection */}
            <div className="form-group">
              <label className="form-label">Battle Type</label>
              <div className="battle-type-selector">
                <button
                  type="button"
                  className={`type-btn ${battleType === 'SELF' ? 'active' : ''}`}
                  onClick={() => setBattleType('SELF')}
                >
                  <span className="type-icon"><i className="fas fa-bullseye" aria-hidden="true"></i></span>
                  <div>
                    <div className="type-title">Self Battle</div>
                    <div className="type-desc">Challenge yourself</div>
                  </div>
                </button>
                <button
                  type="button"
                  className={`type-btn ${battleType === 'FRIEND' ? 'active' : ''}`}
                  onClick={() => setBattleType('FRIEND')}
                >
                  <span className="type-icon"><i className="fas fa-user-group" aria-hidden="true"></i></span>
                  <div>
                    <div className="type-title">Friend Battle</div>
                    <div className="type-desc">Challenge a friend</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Problem Selection */}
            <div className="form-group">
              <label className="form-label">Select Problem</label>

              {/* Search Bar - Same style as Online Judge */}
              <div className="problem-search-header">
                <input
                  type="text"
                  placeholder="Search problems..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="problem-search-input"
                  disabled={loadingProblems}
                />
              </div>

              {/* Problems List */}
              <div className="problems-list">
                {loadingProblems ? (
                  <div className="problems-loading">Loading problems...</div>
                ) : filteredProblems.length === 0 ? (
                  <div className="problems-empty">
                    {searchTerm
                      ? 'No problems match your search'
                      : 'No problems available. Please make sure the backend server is running.'}
                  </div>
                ) : (
                  filteredProblems.map((problem) => (
                    <div
                      key={problem.problemId}
                      className={`problem-item ${selectedProblem === problem.problemId ? 'selected' : ''}`}
                      onClick={() => setSelectedProblem(problem.problemId)}
                    >
                      <div className="problem-info">
                        <span className="problem-title">{problem.title}</span>
                      </div>
                      <span className={`problem-difficulty difficulty-${problem.difficulty.toLowerCase()}`}>
                        {problem.difficulty}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {searchTerm && filteredProblems.length > 0 && (
                <p className="text-sm text-gray-600 mt-1">
                  Found {filteredProblems.length} problem{filteredProblems.length !== 1 ? 's' : ''}
                </p>
              )}

              {problems.length === 0 && !loadingProblems && (
                <p className="text-sm text-red-600 mt-1">
                  No problems found. Please make sure the backend server is running.
                </p>
              )}
            </div>

            {/* Time Limit */}
            <div className="form-group">
              <label className="form-label">
                Time Limit: {timeLimit} minutes
              </label>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={timeLimit}
                onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                className="form-range"
              />
              <div className="range-labels">
                <span>5 min</span>
                <span>120 min</span>
              </div>
            </div>

            {/* Score Stakes Preview */}
            {selectedProblem && (() => {
              const chosenProblem = problems.find((p) => p.problemId === selectedProblem);
              const stakes = getBattleScoreStakes(chosenProblem?.difficulty, battleType);
              return (
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: '10px',
                    background: '#fafafa',
                    border: '1px solid #e5e5e5',
                    marginBottom: '16px',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>
                    <i className="fas fa-trophy" style={{ color: '#d97706', marginRight: '6px' }}></i>
                    Battle Score Stakes ({chosenProblem?.difficulty || 'MEDIUM'})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', color: '#3f3f46' }}>
                    <span>
                      Win: <strong style={{ color: '#047857' }}>+{stakes.win} pts</strong>
                      {stakes.firstTryBonus ? ` (+${stakes.firstTryBonus} 1st-try AC bonus)` : ''}
                    </span>
                    <span>
                      Loss: <strong style={{ color: '#be123c' }}>{stakes.loss} pts</strong>
                    </span>
                    {battleType === 'FRIEND' && (
                      <span>
                        Draw Tie-Breakers: <strong style={{ color: '#b45309' }}>Test Score → Fewer Submissions → Runtime → Memory</strong>
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Opponent ID (only for FRIEND battles) */}
            {battleType === 'FRIEND' && (
              <div className="form-group">
                <label className="form-label">Opponent</label>
                <p className="text-sm text-gray-600 mb-2">Search and select a friend by username</p>
                <input
                  type="text"
                  placeholder="Search friends by username or name..."
                  value={friendSearch}
                  onChange={(e) => setFriendSearch(e.target.value)}
                  className="form-input"
                />

                <div className="friends-selector">
                  {friends.length === 0 ? (
                    <p className="text-sm text-gray-600 mt-2">You have no friends to challenge.</p>
                  ) : (
                    friends
                      .filter((f) =>
                        f.username.toLowerCase().includes(friendSearch.toLowerCase()) ||
                        f.fullName.toLowerCase().includes(friendSearch.toLowerCase())
                      )
                      .slice(0, 50)
                      .map((f) => (
                        <div
                          key={f.friendshipId}
                          className={`friend-select-item ${selectedFriend && selectedFriend.userId === f.userId ? 'selected' : ''}`}
                          onClick={() => { setSelectedFriend(f); setOpponentId(f.userId.toString()); }}
                        >
                          <div className="friend-select-info">
                            <strong>{f.fullName}</strong>
                            <span className="username">
                              @{f.username} · {f.score ?? 0} pts
                            </span>
                          </div>
                          <div className="friend-select-action">
                            {selectedFriend && selectedFriend.userId === f.userId ? 'Selected' : 'Select'}
                          </div>
                        </div>
                      ))
                  )}
                </div>
                {selectedFriend && (
                  <p className="text-sm font-semibold mt-2" style={{ color: '#09090b' }}>
                    Selected opponent: {selectedFriend.fullName} (@{selectedFriend.username})
                  </p>
                )}
              </div>
            )}

            {/* Submit Buttons */}
            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/battles')}
                className="cancel-btn"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="submit-btn"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Battle'}
              </button>
            </div>
          </form>
          {/* Pending Invitations Section */}
          <div className="pending-section">
            <h2 className="pending-title">Pending invitations</h2>
            {loadingPending ? (
              <p className="text-sm text-gray-600">Loading pending invitations...</p>
            ) : pendingInvitations.length === 0 ? (
              <p className="text-sm text-gray-600">No pending invitations.</p>
            ) : (
              <div className="pending-list">
                {pendingInvitations.map((b) => (
                  <div key={b.battleId} className="pending-card">
                    <div className="card-header">
                      <div className="card-type"><i className="fas fa-user-group" aria-hidden="true"></i> Friend</div>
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
                        <button className="cancel-btn" onClick={() => handleCancelBattle(b.battleId)}>Cancel</button>
                      )}

                      {currentUserId && currentUserId === String(b.opponentId) && (
                        <div className="opponent-actions">
                          <button className="submit-btn" onClick={() => handleAcceptBattle(b.battleId)}>Accept</button>
                          <button className="cancel-btn" onClick={() => handleCancelBattle(b.battleId)}>Decline</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modal popup for messages */}
          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="Battle Notification"
            size="small"
            footer={
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '8px 16px',
                    background: '#000000',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            }
          >
            <p style={{ color: '#000000', fontSize: '1rem' }}>{modalMessage}</p>
          </Modal>
        </div>
      </div>
      <Footer />
    </div>



  );
};

export default CreateBattle;
