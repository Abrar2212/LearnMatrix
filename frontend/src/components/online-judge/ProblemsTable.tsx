import React from 'react';
import { Problem } from '../../services/onlineJudgeService';

interface ProblemsTableProps {
  problems: Problem[];
  onRowClick: (slug: string) => void;
}

const getDifficultyStyle = (difficulty: string): React.CSSProperties => {
  switch (difficulty) {
    case 'EASY':
      return { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '2px 10px', borderRadius: '999px' };
    case 'MEDIUM':
      return { background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', padding: '2px 10px', borderRadius: '999px' };
    case 'HARD':
      return { background: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3', padding: '2px 10px', borderRadius: '999px' };
    default:
      return { color: '#52525b' };
  }
};

const ProblemsTable: React.FC<ProblemsTableProps> = ({ problems, onRowClick }) => {
  return (
    <div className="problems-table">
      <div className="table-header">
        <div className="col-status">Status</div>
        <div className="col-title">Title</div>
        <div className="col-acceptance">Acceptance</div>
        <div className="col-difficulty">Difficulty</div>
      </div>

      {problems.length === 0 ? (
        <div className="no-problems">No problems found</div>
      ) : (
        problems.map((problem) => (
          <div
            key={problem.problemId}
            className="table-row"
            onClick={() => onRowClick(problem.slug)}
          >
            <div className="col-status">
              {problem.isSolved ? (
                <span className="solved-icon">✓</span>
              ) : (
                <span className="unsolved-icon">○</span>
              )}
            </div>
            <div className="col-title">
              <span className="problem-title">{problem.title}</span>
              {problem.tags && problem.tags.length > 0 && (
                <div className="problem-tags">
                  {problem.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="col-acceptance">
              {problem.acceptanceRate.toFixed(1)}%
            </div>
            <div className="col-difficulty">
              <span
                className="difficulty-badge"
                style={getDifficultyStyle(problem.difficulty)}
              >
                {problem.difficulty}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default ProblemsTable;
