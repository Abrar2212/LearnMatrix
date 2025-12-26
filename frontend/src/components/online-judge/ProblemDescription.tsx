import React from 'react';
import { ProblemDetail } from '../../services/onlineJudgeService';

interface ProblemDescriptionProps {
  problem: ProblemDetail;
}

const ProblemDescription: React.FC<ProblemDescriptionProps> = ({ problem }) => {
  return (
    <div className="problem-description">
      <div className="problem-title-section">
        <h1>{problem.title}</h1>
        <span className={`difficulty difficulty-${problem.difficulty.toLowerCase()}`}>
          {problem.difficulty}
        </span>
      </div>

      {problem.tags && problem.tags.length > 0 && (
        <div className="problem-tags">
          {problem.tags.map((tag, index) => (
            <span key={index} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="problem-section">
        <div
          className="problem-text"
          dangerouslySetInnerHTML={{
            __html: problem.description.replace(/\n/g, '<br/>'),
          }}
        />
      </div>

      {problem.inputFormat && (
        <div className="problem-section">
          <h3>Input Format</h3>
          <div className="format-text">{problem.inputFormat}</div>
        </div>
      )}

      {problem.outputFormat && (
        <div className="problem-section">
          <h3>Output Format</h3>
          <div className="format-text">{problem.outputFormat}</div>
        </div>
      )}

      {problem.constraints && (
        <div className="problem-section">
          <h3>Constraints</h3>
          <div className="format-text">{problem.constraints}</div>
        </div>
      )}

      {problem.sampleInput && problem.sampleOutput && (
        <div className="problem-section">
          <h3>Example</h3>
          <div className="example-box">
            <div className="example-item">
              <strong>Input:</strong>
              <pre>{problem.sampleInput}</pre>
            </div>
            <div className="example-item">
              <strong>Output:</strong>
              <pre>{problem.sampleOutput}</pre>
            </div>
          </div>
        </div>
      )}

      {problem.explanation && (
        <div className="problem-section">
          <h3>Explanation</h3>
          <div className="format-text">{problem.explanation}</div>
        </div>
      )}

      {problem.hints && (
        <div className="problem-section">
          <h3>Hints</h3>
          <div className="format-text">{problem.hints}</div>
        </div>
      )}
    </div>
  );
};

export default ProblemDescription;
