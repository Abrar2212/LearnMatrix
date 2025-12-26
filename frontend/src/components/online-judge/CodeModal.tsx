import React from 'react';
import Editor from '@monaco-editor/react';

interface Submission {
  submissionId: number;
  problemTitle: string;
  languageName: string;
  status: string;
  testCasesPassed: number;
  totalTestCases: number;
  score: number;
  sourceCode: string;
}

interface CodeModalProps {
  submission: Submission | null;
  isOpen: boolean;
  theme: 'light' | 'dark';
  onClose: () => void;
}

const CodeModal: React.FC<CodeModalProps> = ({
  submission,
  isOpen,
  theme,
  onClose,
}) => {
  if (!isOpen || !submission) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Submission Code - {submission.problemTitle}</h3>
          <div className="modal-info">
            <span className={`status-badge status-${submission.status.toLowerCase()}`}>
              {submission.status === 'ACCEPTED' ? 'ACCEPTED' : 
               submission.status === 'WRONG_ANSWER' ? 'WRONG ANSWER' : 
               submission.status === 'RUNTIME_ERROR' ? 'RUNTIME ERROR' :
               submission.status === 'COMPILATION_ERROR' ? 'COMPILATION ERROR' :
               submission.status === 'TIME_LIMIT_EXCEEDED' ? 'TIME LIMIT EXCEEDED' : 'ERROR'}
            </span>
            <span className="submission-details-text">
              {submission.languageName} • {submission.testCasesPassed}/{submission.totalTestCases} passed • {Math.round(submission.score)}%
            </span>
          </div>
          <button 
            className="modal-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="modal-body">
          <Editor
            height="500px"
            language={submission.languageName.toLowerCase() === 'c++' ? 'cpp' : 
                     submission.languageName.toLowerCase() === 'python' ? 'python' :
                     submission.languageName.toLowerCase() === 'java' ? 'java' :
                     submission.languageName.toLowerCase() === 'c' ? 'c' : 
                     submission.languageName.toLowerCase()}
            value={submission.sourceCode || '// No source code available for this submission\n// This might be due to:\n// 1. The submission was made before source code storage was implemented\n// 2. A database issue\n// 3. The submission failed to save properly'}
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            options={{
              readOnly: true,
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default CodeModal;
