import React from 'react';
import Editor from '@monaco-editor/react';
import Modal from '../common/Modal';
import './CodeModal.css';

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
  if (!submission) return null;

  const getStatusText = () => {
    switch (submission.status) {
      case 'ACCEPTED': return 'ACCEPTED';
      case 'WRONG_ANSWER': return 'WRONG ANSWER';
      case 'RUNTIME_ERROR': return 'RUNTIME ERROR';
      case 'COMPILATION_ERROR': return 'COMPILATION ERROR';
      case 'TIME_LIMIT_EXCEEDED': return 'TIME LIMIT EXCEEDED';
      default: return 'ERROR';
    }
  };

  const getLanguage = () => {
    const lang = submission.languageName.toLowerCase();
    if (lang === 'c++') return 'cpp';
    if (lang === 'python') return 'python';
    if (lang === 'java') return 'java';
    if (lang === 'c') return 'c';
    return lang;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Submission Code - ${submission.problemTitle}`}
      size="fullscreen"
      className="code-modal"
    >
      <div className="code-modal-info">
        <span className={`status-badge status-${submission.status.toLowerCase()}`}>
          {getStatusText()}
        </span>
        <span className="submission-details-text">
          {submission.languageName} • {submission.testCasesPassed}/{submission.totalTestCases} passed • {Math.round(submission.score)}%
        </span>
      </div>

      <div className="code-modal-editor">
        <Editor
          height="80vh"
          language={getLanguage()}
          value={submission.sourceCode || '// No source code available for this submission\n// This might be due to:\n// 1. The submission was made before source code storage was implemented\n// 2. A database issue\n// 3. The submission failed to save properly'}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            readOnly: true,
            fontSize: 15,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>
    </Modal>
  );
};

export default CodeModal;
