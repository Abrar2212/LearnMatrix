import React from 'react';
import ActionButton from '../button/ActionButton';

interface ProblemsHeaderProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onBackClick: () => void;
}

const ProblemsHeader: React.FC<ProblemsHeaderProps> = ({
  searchTerm,
  onSearchChange,
  onBackClick,
}) => {
  return (
    <div className="problems-header">
      <h1>Problems</h1>
      <div className="header-actions">
        <input
          type="text"
          placeholder="Search problems..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
        />
        <ActionButton
          color="primary"
          variant="contained"
          onClick={onBackClick}
        >
          ← Back to Dashboard
        </ActionButton>
      </div>
    </div>
  );
};

export default ProblemsHeader;
