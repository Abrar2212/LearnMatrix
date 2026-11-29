import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { onlineJudgeService, ProblemDetail } from '../../services/onlineJudgeService';
import ActionButton from '../../components/button/ActionButton';
import ProblemDescription from '../../components/online-judge/ProblemDescription';
import CodeEditorPanel from '../../components/online-judge/CodeEditorPanel';
import OutputPanel from '../../components/online-judge/OutputPanel';
import SubmissionsTab from '../../components/online-judge/SubmissionsTab';
import CodeModal from '../../components/online-judge/CodeModal';
import { useCodeEditor } from '../../hooks/useCodeEditor';
import { useResizablePanels } from '../../hooks/useResizablePanels';
import './ProblemDetailPage.css';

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

const ProblemDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  // Core state
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'submissions'>('description');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [selectedTestCase, setSelectedTestCase] = useState<number>(0);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Custom hooks
  const { languages, selectedLanguage, code, setCode, handleLanguageChange } = useCodeEditor();
  const {
    outputHeight,
    leftPanelWidth,
    handleMouseDown,
    handleVerticalDividerMouseDown,
  } = useResizablePanels();

  // Initialize
  useEffect(() => {
    fetchProblem();
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, [slug]);

  // Dark mode belongs to this page only: clear it when leaving so other pages stay light
  useEffect(() => () => document.documentElement.removeAttribute('data-theme'), []);

  useEffect(() => {
    if (activeTab === 'submissions' && problem) {
      fetchSubmissions();
    }
  }, [activeTab, problem]);

  // API Methods
  const fetchProblem = async () => {
    try {
      if (!slug) return;
      const data = await onlineJudgeService.getProblemBySlug(slug);
      setProblem(data);
    } catch (error) {
      console.error('Error fetching problem:', error);
      alert('Error loading problem');
      navigate('/online-judge');
    }
  };

  const fetchSubmissions = async () => {
    try {
      setLoadingSubmissions(true);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await onlineJudgeService.getUserSubmissions(0, 50, user.userId);
      const data = response.data || response;
      const allSubmissions = data.content || [];
      
      const problemSubmissions = problem 
        ? allSubmissions.filter(
            (sub: Submission) => 
              sub.problemTitle === problem.title || 
              sub.problemTitle?.toLowerCase() === problem.title?.toLowerCase()
          )
        : allSubmissions;
      
      setSubmissions(problemSubmissions);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      setSubmissions([]);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleRunCode = async () => {
    if (!problem || !selectedLanguage || !code.trim()) {
      alert('Please write some code first');
      return;
    }

    setIsRunning(true);
    setOutput('Running...');
    setSubmissionResult(null);

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const result = await onlineJudgeService.runCode({
        problemId: problem.problemId,
        languageId: selectedLanguage.languageId,
        sourceCode: code,
        userId: user.userId,
      });

      setSubmissionResult(result);

      let outputText = `Status: ${result.status}\n`;
      outputText += `Test Cases: ${result.testCasesPassed}/${result.totalTestCases} passed\n`;
      
      if (result.executionTime) outputText += `Execution Time: ${result.executionTime}ms\n`;
      if (result.memoryUsed) outputText += `Memory Used: ${result.memoryUsed}KB\n`;
      if (result.score) outputText += `Score: ${result.score.toFixed(2)}%\n`;
      if (result.errorMessage) outputText += `\nError:\n${result.errorMessage}`;
      if (result.compileOutput) outputText += `\nCompile Output:\n${result.compileOutput}`;

      setOutput(outputText);
    } catch (error: any) {
      setOutput(`Error: ${error.response?.data?.message || error.message}`);
      setSubmissionResult(null);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!problem || !selectedLanguage || !code.trim()) {
      alert('Please write some code first');
      return;
    }

    if (!confirm('Submit your solution?')) return;

    setIsRunning(true);
    setOutput('Submitting...');
    setSubmissionResult(null);

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const result = await onlineJudgeService.submitCode({
        problemId: problem.problemId,
        languageId: selectedLanguage.languageId,
        sourceCode: code,
        userId: user.userId,
      });

      setSubmissionResult(result);

      let outputText = `Status: ${result.status}\n`;
      outputText += `Test Cases: ${result.testCasesPassed}/${result.totalTestCases} passed\n`;
      
      if (result.executionTime) outputText += `Execution Time: ${result.executionTime}ms\n`;
      if (result.memoryUsed) outputText += `Memory Used: ${result.memoryUsed}KB\n`;
      if (result.score) outputText += `Score: ${result.score.toFixed(2)}%\n`;
      if (result.errorMessage) outputText += `\nError:\n${result.errorMessage}`;
      if (result.compileOutput) outputText += `\nCompile Output:\n${result.compileOutput}`;

      setOutput(outputText);
      fetchSubmissions();
    } catch (error: any) {
      setOutput(`Error: ${error.response?.data?.message || error.message}`);
      setSubmissionResult(null);
    } finally {
      setIsRunning(false);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const handleTaskClick = (problemSlug: string) => {
    navigate(`/online-judge/problems/${problemSlug}`);
  };

  const handleStatusClick = (submission: Submission) => {
    if (!submission.sourceCode) {
      alert('No source code available for this submission');
      return;
    }
    setSelectedSubmission(submission);
    setShowCodeModal(true);
  };

  if (!problem) {
    return <div className="loading">Loading problem...</div>;
  }

  return (
    <div className="problem-detail-page">
      <div className="problem-header">
        <ActionButton
          color="primary"
          variant="contained"
          onClick={() => navigate('/online-judge')}
        >
          <i className="fas fa-arrow-left" aria-hidden="true"></i> Back to Problems
        </ActionButton>
        <ActionButton
          color="secondary"
          variant="outlined"
          onClick={toggleTheme}
        >
          <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`} aria-hidden="true"></i>
          {theme === 'light' ? 'Dark' : 'Light'}
        </ActionButton>
      </div>

      <div className="problem-container">
        <div 
          className="problem-left" 
          style={{ 
            width: `${leftPanelWidth}%`,
            transition: 'width 0.15s ease-out'
          }}
        >
          <div className="problem-tabs">
            <button
              className={activeTab === 'description' ? 'active' : ''}
              onClick={() => setActiveTab('description')}
            >
              Description
            </button>
            <button
              className={activeTab === 'submissions' ? 'active' : ''}
              onClick={() => setActiveTab('submissions')}
            >
              Submissions
            </button>
          </div>

          {activeTab === 'description' && problem && (
            <ProblemDescription problem={problem} />
          )}

          {activeTab === 'submissions' && (
            <SubmissionsTab
              submissions={submissions}
              loadingSubmissions={loadingSubmissions}
              onStatusClick={handleStatusClick}
              onTaskClick={handleTaskClick}
              onRefresh={fetchSubmissions}
            />
          )}
        </div>

        <div 
          className={`w-1.5 cursor-col-resize flex-shrink-0 flex items-center justify-center group`}
          onMouseDown={handleVerticalDividerMouseDown}
        >
          <div className="w-0.5 h-8 rounded-full bg-gray-500 group-hover:bg-white transition-colors"></div>
        </div>

        <div 
          className="problem-right" 
          style={{ 
            width: `${100 - leftPanelWidth}%`,
            transition: 'width 0.15s ease-out'
          }}
        >
          <CodeEditorPanel
            code={code}
            selectedLanguage={selectedLanguage}
            languages={languages}
            isRunning={isRunning}
            theme={theme}
            onCodeChange={setCode}
            onLanguageChange={handleLanguageChange}
            onRunCode={handleRunCode}
            onSubmitCode={handleSubmit}
          />

          <OutputPanel
            output={output}
            outputHeight={outputHeight}
            submissionResult={submissionResult}
            selectedTestCase={selectedTestCase}
            onResizeHandleMouseDown={handleMouseDown}
            onTestCaseSelect={setSelectedTestCase}
          />
        </div>
      </div>

      <CodeModal
        submission={selectedSubmission}
        isOpen={showCodeModal}
        theme={theme}
        onClose={() => setShowCodeModal(false)}
      />
    </div>
  );
};

export default ProblemDetailPage;
