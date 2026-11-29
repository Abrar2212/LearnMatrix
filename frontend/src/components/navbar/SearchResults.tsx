import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserSearchResult, ProblemSearchResult } from '../../services/searchService';
import './SearchResults.css';

interface SearchResultsProps {
  users: UserSearchResult[];
  problems: ProblemSearchResult[];
  onClose: () => void;
  loading: boolean;
}

const SearchResults: React.FC<SearchResultsProps> = ({ users, problems, onClose, loading }) => {
  const navigate = useNavigate();

  const handleUserClick = (userId: number) => {
    navigate(`/profile?userId=${userId}`);
    onClose();
  };

  const handleProblemClick = (slug: string) => {
    navigate(`/online-judge/problems/${slug}`);
    onClose();
  };

  const getDifficultyClass = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'difficulty-easy';
      case 'medium':
        return 'difficulty-medium';
      case 'hard':
        return 'difficulty-hard';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="search-results-dropdown">
        <div className="search-loading">Searching...</div>
      </div>
    );
  }

  const hasResults = users.length > 0 || problems.length > 0;

  if (!hasResults) {
    return (
      <div className="search-results-dropdown">
        <div className="search-empty">No results found</div>
      </div>
    );
  }

  return (
    <div className="search-results-dropdown">
      {users.length > 0 && (
        <div className="search-section">
          <h4 className="search-section-title">Users</h4>
          {users.map((user) => (
            <div
              key={user.userId}
              className="search-result-item user-item"
              onClick={() => handleUserClick(user.userId)}
            >
              <div className="user-avatar">
                {user.profilePictureUrl ? (
                  <img src={user.profilePictureUrl} alt={user.fullName} />
                ) : (
                  <div className="avatar-placeholder">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="user-info">
                <div className="user-name">{user.fullName}</div>
                <div className="user-username">
                  @{user.username}
                  {user.score !== undefined ? ` · ${user.score} pts` : ''}
                </div>
                {user.title && <div className="user-title">{user.title}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {problems.length > 0 && (
        <div className="search-section">
          <h4 className="search-section-title">Problems</h4>
          {problems.map((problem) => (
            <div
              key={problem.problemId}
              className="search-result-item problem-item"
              onClick={() => handleProblemClick(problem.slug)}
            >
              <div className="problem-info">
                <div className="problem-title">{problem.title}</div>
                <div className="problem-meta">
                  <span className={`difficulty-badge ${getDifficultyClass(problem.difficulty)}`}>
                    {problem.difficulty}
                  </span>
                  {problem.acceptanceRate !== undefined && (
                    <span className="acceptance-rate">
                      {problem.acceptanceRate.toFixed(1)}% acceptance
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
