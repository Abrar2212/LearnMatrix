import React from 'react';
import ActionButton from '../button/ActionButton';

interface Submission {
  submissionId: number;
  problemTitle: string;
  problemSlug: string;
  languageName: string;
  status: string;
  executionTime: number;
  memoryUsed: number;
  score: number;
  submittedAt: string;
  testCasesPassed: number;
  totalTestCases: number;
  sourceCode: string;
}

interface SubmissionsTabProps {
  submissions: Submission[];
  loadingSubmissions: boolean;
  onStatusClick: (submission: Submission) => void;
  onTaskClick: (problemSlug: string) => void;
  onRefresh: () => void;
}

const SubmissionsTab: React.FC<SubmissionsTabProps> = ({
  submissions,
  loadingSubmissions,
  onStatusClick,
  onTaskClick,
  onRefresh,
}) => {
  return (
    <div className="submissions-tab">
      {loadingSubmissions ? (
        <div className="submissions-loading">
          <p>Loading submissions...</p>
        </div>
      ) : submissions.length === 0 ? (
        <div className="no-submissions">
          <p>No submissions yet for this problem. Submit your solution to see it here!</p>
          <ActionButton
            variant="outlined"
            color="primary"
            onClick={onRefresh}
            style={{ marginTop: '16px' }}
          >
            Refresh
          </ActionButton>
        </div>
      ) : (
        <div className="submissions-table-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Submissions ({submissions.length})
            </h3>
            <ActionButton
              variant="outlined"
              color="primary"
              onClick={onRefresh}
              style={{ padding: '4px 12px', fontSize: '12px' }}
            >
              Refresh
            </ActionButton>
          </div>
          <table className="submissions-table">
            <thead>
              <tr>
                <th>Submission Time</th>
                <th>Task</th>
                <th>Language</th>
                <th>Score</th>
                <th>Status</th>
                <th>Exec Time</th>
                <th>Memory</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.submissionId}>
                  <td>{new Date(submission.submittedAt).toLocaleString()}</td>
                  <td 
                    className="task-cell clickable"
                    onClick={() => onTaskClick(submission.problemSlug)}
                    title="Click to view problem"
                  >
                    {submission.problemTitle}
                  </td>
                  <td>{submission.languageName}</td>
                  <td className="score-cell">{Math.round(submission.score)}</td>
                  <td>
                    <span 
                      className={`status-badge status-${submission.status.toLowerCase()} clickable`}
                      onClick={() => onStatusClick(submission)}
                      title="Click to view code"
                    >
                      {submission.status === 'ACCEPTED' ? 'AC' : 
                       submission.status === 'WRONG_ANSWER' ? 'WA' : 
                       submission.status === 'RUNTIME_ERROR' ? 'RE' :
                       submission.status === 'COMPILATION_ERROR' ? 'CE' :
                       submission.status === 'TIME_LIMIT_EXCEEDED' ? 'TLE' : 'ERROR'}
                    </span>
                  </td>
                  <td>{submission.executionTime} ms</td>
                  <td>{submission.memoryUsed} KiB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SubmissionsTab;
