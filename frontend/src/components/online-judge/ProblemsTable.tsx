import React from 'react';
import { Problem } from '../../services/onlineJudgeService';

interface ProblemsTableProps {
  problems: Problem[];
  onRowClick: (slug: string) => void;
}

const getDifficultyColor = (difficulty: string): string => {
  switch (difficulty) {
    case 'EASY':
      return '#00b8a3';
    case 'MEDIUM':
      return '#ffc01e';
    case 'HARD':
      return '#ef4743';
    default:
      return '#666';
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
                style={{ color: getDifficultyColor(problem.difficulty) }}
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
