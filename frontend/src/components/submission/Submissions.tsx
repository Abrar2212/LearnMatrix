import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onlineJudgeService } from '../../services/onlineJudgeService';
import ActionButton from '../button/ActionButton';
import CodeModal from '../online-judge/CodeModal';
import './Submissions.css';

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

interface SubmissionsProps {
  userId?: number;
  limit?: number;
  showHeader?: boolean;
}

const Submissions: React.FC<SubmissionsProps> = ({
  userId,
  limit = 10,
  showHeader = true
}) => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
    }
    fetchSubmissions();
  }, [userId, currentPage]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const targetUserId = userId || user.userId;

      if (!targetUserId) {
        console.error('No user ID available');
        return;
      }

      const response = await onlineJudgeService.getUserSubmissions(currentPage, limit, targetUserId);
      console.log('Submissions response:', response);

      // Extract data from ApiResponse wrapper
      const data = response.data || response;
      const allSubmissions = data.content || [];

      setSubmissions(allSubmissions);
      setTotalPages(data.totalPages || 0);

      console.log('Fetched submissions:', allSubmissions);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProblemClick = (problemSlug: string) => {
    navigate(`/online-judge/problems/${problemSlug}`);
  };

  const handleStatusClick = (submission: Submission) => {
    console.log('Selected submission for modal:', submission);

    if (!submission.sourceCode) {
      alert('No source code available for this submission');
      return;
    }

    setSelectedSubmission(submission);
    setShowCodeModal(true);
  };

  const getStatusBadgeText = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'AC';
      case 'WRONG_ANSWER': return 'WA';
      case 'RUNTIME_ERROR': return 'RE';
      case 'COMPILATION_ERROR': return 'CE';
      case 'TIME_LIMIT_EXCEEDED': return 'TLE';
      case 'MEMORY_LIMIT_EXCEEDED': return 'MLE';
      default: return 'ERROR';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) {
    return (
      <div className="submissions-loading">
        <p>Loading submissions...</p>
      </div>
    );
  }

  return (
    <div className="submissions-component">
      {showHeader && (
        <div className="submissions-header">
          <h2>My Submissions</h2>
          <ActionButton
            variant="outlined"
            color="primary"
            onClick={fetchSubmissions}
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            Refresh
          </ActionButton>
        </div>
      )}

      {submissions.length === 0 ? (
        <div className="no-submissions">
          <p>No submissions found. Start coding to see your submissions here!</p>
          <ActionButton
            variant="contained"
            color="primary"
            onClick={() => navigate('/online-judge')}
            style={{ marginTop: '16px' }}
          >
            Go to Online Judge
          </ActionButton>
        </div>
      ) : (
        <>
          <div className="submissions-table-container">
            <table className="submissions-table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Runtime</th>
                  <th>Memory</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.submissionId}>
                    <td
                      className="problem-cell clickable"
                      onClick={() => handleProblemClick(submission.problemSlug)}
                      title="Click to view problem"
                    >
                      {submission.problemTitle}
                    </td>
                    <td>{submission.languageName}</td>
                    <td>
                      <span
                        className={`status-badge status-${submission.status.toLowerCase().replace('_', '-')} clickable`}
                        onClick={() => handleStatusClick(submission)}
                        title="Click to view code"
                      >
                        {getStatusBadgeText(submission.status)}
                      </span>
                    </td>
                    <td className="score-cell">{Math.round(submission.score)}%</td>
                    <td>{submission.executionTime || 0} ms</td>
                    <td>{submission.memoryUsed || 0} KB</td>
                    <td className="date-cell">{formatDate(submission.submittedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="submissions-pagination">
              <ActionButton
                variant="outlined"
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
              >
                Previous
              </ActionButton>

              <span className="pagination-info">
                Page {currentPage + 1} of {totalPages}
              </span>

              <ActionButton
                variant="outlined"
                onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                disabled={currentPage === totalPages - 1}
              >
                Next
              </ActionButton>
            </div>
          )}
        </>
      )}

      {/* Code Modal */}
      <CodeModal
        submission={selectedSubmission}
        isOpen={showCodeModal}
        theme={theme}
        onClose={() => setShowCodeModal(false)}
      />
    </div>
  );
};

export default Submissions;