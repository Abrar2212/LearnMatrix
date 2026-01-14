import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import battleService from '../../services/battleService';
import { onlineJudgeService, Problem } from '../../services/onlineJudgeService';
import Navbar from '../../components/navbar/navbar';
import ProblemsTable from '../../components/online-judge/ProblemsTable';
import './CreateBattle.css';

const CreateBattle: React.FC = () => {
  const [battleType, setBattleType] = useState<'SELF' | 'FRIEND'>('SELF');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<number | null>(null);
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [opponentId, setOpponentId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadProblems();
  }, []);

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
      alert('Please select a problem');
      return;
    }

    if (battleType === 'FRIEND' && !opponentId) {
      alert('Please enter opponent ID for friend battle');
      return;
    }

    try {
      setLoading(true);
      const battle = await battleService.createBattle({
        problemId: selectedProblem,
        battleType,
        timeLimit,
        opponentId: battleType === 'FRIEND' ? parseInt(opponentId) : undefined,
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
        // For FRIEND battles, navigate back to battles list
        alert('Battle invitation sent!');
        navigate('/battles');
      }
    } catch (error) {
      console.error('Failed to create battle:', error);
      alert('Failed to create battle');
    } finally {
      setLoading(false);
    }
  };

  // Filter problems based on search term
  const filteredProblems = problems.filter((problem) =>
    problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    problem.difficulty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="create-battle-page">
        <div className="create-battle-container">
          <h1 className="text-3xl font-bold text-white mb-6">Create Battle</h1>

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
                  <span className="type-icon">🎯</span>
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
                  <span className="type-icon">⚔️</span>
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

            {/* Opponent ID (only for FRIEND battles) */}
            {battleType === 'FRIEND' && (
              <div className="form-group">
                <label className="form-label">Opponent User ID</label>
                <input
                  type="number"
                  value={opponentId}
                  onChange={(e) => setOpponentId(e.target.value)}
                  placeholder="Enter opponent's user ID"
                  className="form-input"
                  required
                />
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
        </div>
      </div>
    </div>
  );
};

export default CreateBattle;
