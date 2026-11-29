import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import ProblemDescription from '../../components/online-judge/ProblemDescription';
import CodeEditorPanel from '../../components/online-judge/CodeEditorPanel';
import OutputPanel from '../../components/online-judge/OutputPanel';
import BattleResultsModal from '../battle/BattleResultsModal';
import { onlineJudgeService, ProblemDetail } from '../../services/onlineJudgeService';
import battleService, {
  Battle,
  getBattleScoreStakes,
  notifyScoreUpdated,
} from '../../services/battleService';
import { authService } from '../../services/authService';
import { useCodeEditor } from '../../hooks/useCodeEditor';
import { useResizablePanels } from '../../hooks/useResizablePanels';
import './ProblemInBattle.css';

const getCurrentUserId = (): number | undefined => {
  const user = authService.getCurrentUser();
  return user?.userId;
};

const clearBattleLocalStorage = () => {
  localStorage.removeItem('battleMode');
  localStorage.removeItem('battleId');
  localStorage.removeItem('timeLimit');
  localStorage.removeItem('startTime');
};

const ProblemInBattle: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [battleId, setBattleId] = useState<number | null>(null);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [selectedTestCase, setSelectedTestCase] = useState<number>(0);
  const [battleEnded, setBattleEnded] = useState(false);
  const [surrendered, setSurrendered] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [battleData, setBattleData] = useState<Battle | null>(null);

  const timerRef = useRef<number | null>(null);
  const pollingRef = useRef<number | null>(null);
  const battleIdRef = useRef<number | null>(null);
  const battleEndedRef = useRef<boolean>(false);

  const { languages, selectedLanguage, code, setCode, handleLanguageChange } = useCodeEditor();
  const { outputHeight, leftPanelWidth, handleMouseDown } = useResizablePanels();

  useEffect(() => {
    loadProblem();
    initializeBattle();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const stopAllTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  };

  const loadProblem = async () => {
    if (!slug) return;
    try {
      setLoading(true);
      const data = await onlineJudgeService.getProblemBySlug(slug);
      setProblem(data);
    } catch (error) {
      console.error('Failed to load problem:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeBattle = async () => {
    const queryBattleId = searchParams.get('battleId');
    const battleIdStr = queryBattleId || localStorage.getItem('battleId');

    if (!battleIdStr) {
      alert('Battle information not found');
      navigate('/battles');
      return;
    }

    const parsedBattleId = parseInt(battleIdStr, 10);
    setBattleId(parsedBattleId);
    battleIdRef.current = parsedBattleId;

    try {
      const fetchedBattle = await battleService.getBattle(parsedBattleId);
      setBattleData(fetchedBattle);

      if (fetchedBattle.status === 'COMPLETED') {
        battleEndedRef.current = true;
        setBattleEnded(true);
        setShowResults(true);
        clearBattleLocalStorage();
        return;
      }

      // Time left comes from the server's clock. Working it out from startTime here broke on deploy:
      // the server runs in UTC, the browser read the time as local, and battles "expired" on arrival.
      const remaining =
        fetchedBattle.remainingSeconds ??
        (fetchedBattle.timeLimit || parseInt(localStorage.getItem('timeLimit') || '30', 10)) * 60;
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        await finalizeExpiredBattle(parsedBattleId);
        return;
      }

      startBattlePolling(parsedBattleId);

      timerRef.current = window.setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            finalizeExpiredBattle(parsedBattleId);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.error('Failed to load battle state:', err);
      navigate('/battles');
    }
  };

  const startBattlePolling = (activeBattleId: number) => {
    pollingRef.current = window.setInterval(async () => {
      try {
        const latest = await battleService.getBattle(activeBattleId);
        setBattleData(latest);
        if (latest.remainingSeconds != null) setTimeRemaining(latest.remainingSeconds); // stay in sync with the server

        if (latest.status === 'COMPLETED' && !battleEndedRef.current) {
          stopAllTimers();
          battleEndedRef.current = true;
          setBattleEnded(true);
          clearBattleLocalStorage();
          notifyScoreUpdated();
          setShowResults(true);
        }
      } catch (error) {
        console.error('Error polling battle status:', error);
      }
    }, 2000);
  };

  const finalizeExpiredBattle = async (targetBattleId?: number) => {
    const idToEnd = targetBattleId ?? battleIdRef.current;
    if (!idToEnd || battleEndedRef.current) return;

    battleEndedRef.current = true;
    setBattleEnded(true);
    stopAllTimers();
    clearBattleLocalStorage();

    setOutput("⏰ TIME'S UP! Calculating battle outcome and draw tie-breakers...");
    try {
      const completed = await battleService.endBattle(idToEnd);
      setBattleData(completed);
      notifyScoreUpdated();
      setShowResults(true);
    } catch (error) {
      console.error('Failed to finalize battle:', error);
      try {
        const latest = await battleService.getBattle(idToEnd);
        setBattleData(latest);
        if (latest.status === 'COMPLETED') {
          notifyScoreUpdated();
          setShowResults(true);
        }
      } catch {
        navigate('/battles?tab=all');
      }
    }
  };

  const handleEndOrSurrender = async () => {
    const activeBattleId = battleIdRef.current || battleId;
    if (!activeBattleId || battleEndedRef.current) return;

    const isSelf = battleData?.battleType === 'SELF' || !battleData?.opponentId;

    if (isSelf) {
      const confirmed = window.confirm(
        'End this solo battle now? If you have not solved the problem yet, you will lose score points.'
      );
      if (!confirmed) return;

      battleEndedRef.current = true;
      setBattleEnded(true);
      stopAllTimers();
      clearBattleLocalStorage();

      try {
        const ended = await battleService.endBattle(activeBattleId);
        setBattleData(ended);
        notifyScoreUpdated();
        setShowResults(true);
      } catch (err) {
        console.error('Failed to end solo battle:', err);
        navigate('/battles?tab=all');
      }
    } else {
      const confirmed = window.confirm(
        'Are you sure you want to surrender? Your opponent will win and gain score, and you will lose points.'
      );
      if (!confirmed) return;

      battleEndedRef.current = true;
      setBattleEnded(true);
      setSurrendered(true);
      stopAllTimers();
      clearBattleLocalStorage();

      try {
        const ended = await battleService.surrenderBattle(activeBattleId);
        setBattleData(ended);
        notifyScoreUpdated();
        setShowResults(true);
      } catch (err) {
        console.error('Failed to surrender battle:', err);
        navigate('/battles?tab=all');
      }
    }
  };

  const handleRunCode = async () => {
    if (!problem || !selectedLanguage || battleEndedRef.current) return;

    setIsRunning(true);
    setOutput('Running code...');

    try {
      const result = await onlineJudgeService.runCode({
        problemId: problem.problemId,
        languageId: selectedLanguage.languageId,
        sourceCode: code,
      });

      setSubmissionResult(result);

      const passed = result.testCasesPassed || 0;
      const total = result.totalTestCases || 1;

      setOutput(
        `Status: ${result.status}\n` +
          `Test Cases: ${passed}/${total} passed\n` +
          `Execution Time: ${result.executionTime || 0}ms\n` +
          `Memory: ${result.memoryUsed || 0}KB\n` +
          (result.errorMessage ? `\nError: ${result.errorMessage}` : '')
      );
    } catch (error: any) {
      setOutput(`Error: ${error.message || 'Failed to run code'}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    const activeBattleId = battleIdRef.current || battleId;
    if (!problem || !activeBattleId || !selectedLanguage || battleEndedRef.current) return;

    setIsRunning(true);
    setOutput('Submitting solution...');

    try {
      const result = await onlineJudgeService.submitCode({
        problemId: problem.problemId,
        languageId: selectedLanguage.languageId,
        sourceCode: code,
        userId: getCurrentUserId(),
      });

      await battleService.submitBattleCode({
        battleId: activeBattleId,
        problemId: problem.problemId,
        languageId: selectedLanguage.languageId,
        sourceCode: code,
        status: result.status,
        score: result.score,
        testCasesPassed: result.testCasesPassed,
        totalTestCases: result.totalTestCases,
        executionTime: result.executionTime,
        memoryUsed: result.memoryUsed,
      });

      setSubmissionResult(result);

      // Refresh battle state so live submission counts and auto-win status update immediately
      const updatedBattle = await battleService.getBattle(activeBattleId);
      setBattleData(updatedBattle);

      const passed = result.testCasesPassed || 0;
      const total = result.totalTestCases || 0;
      const scorePct = total > 0 ? (passed / total) * 100 : result.score || 0;
      const isAccepted =
        String(result.status).toUpperCase() === 'ACCEPTED' || (total > 0 && passed === total);

      let outputText =
        `📝 SUBMISSION RESULT\n\n` +
        `Status: ${result.status}\n` +
        `Test Cases: ${passed}/${total || '?'} passed\n` +
        `Score: ${scorePct.toFixed(0)}%\n` +
        `Execution Time: ${result.executionTime || 0}ms\n` +
        `Memory Used: ${result.memoryUsed || 0}KB\n`;

      if (result.errorMessage) {
        outputText += `\nError: ${result.errorMessage}`;
      }

      if (isAccepted || updatedBattle.status === 'COMPLETED') {
        outputText += `\n\n🏆 ALL TEST CASES PASSED! Battle completed!`;
        setOutput(outputText);

        stopAllTimers();
        battleEndedRef.current = true;
        setBattleEnded(true);
        clearBattleLocalStorage();
        notifyScoreUpdated();
        setShowResults(true);
      } else {
        outputText += `\n\nKeep going! Remember: fewer submissions break draws if test scores are tied.`;
        setOutput(outputText);
      }
    } catch (error: any) {
      setOutput(`Error: ${error.message || 'Failed to submit code'}`);
    } finally {
      setIsRunning(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = (): string => {
    if (timeRemaining > 300) return '#059669';
    if (timeRemaining > 60) return '#d97706';
    return '#e11d48';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="loading-container">Loading problem...</div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-white">
        <div className="error-container">Problem not found</div>
      </div>
    );
  }

  const currentUserId = getCurrentUserId() || 0;
  const isChallenger = battleData ? currentUserId === battleData.challengerId : true;
  const isSelfBattle = battleData?.battleType === 'SELF' || !battleData?.opponentId;
  const mySubmissions = battleData
    ? isChallenger
      ? (battleData.challengerSubmissionCount ?? 0)
      : (battleData.opponentSubmissionCount ?? 0)
    : 0;
  const oppSubmissions = battleData
    ? isChallenger
      ? (battleData.opponentSubmissionCount ?? 0)
      : (battleData.challengerSubmissionCount ?? 0)
    : 0;
  const myBestScore = battleData
    ? isChallenger
      ? (battleData.challengerBestScore ?? 0)
      : (battleData.opponentBestScore ?? 0)
    : 0;
  const oppBestScore = battleData
    ? isChallenger
      ? (battleData.opponentBestScore ?? 0)
      : (battleData.challengerBestScore ?? 0)
    : 0;

  const stakes = getBattleScoreStakes(
    battleData?.problemDifficulty || problem.difficulty,
    battleData?.battleType || 'FRIEND'
  );

  return (
    <div className="battle-page">
      <div className="battle-container">
        {/* Battle Timer Header */}
        <div
          className="battle-timer-header"
          style={{ borderTopColor: battleEnded ? '#10b981' : getTimerColor() }}
        >
          <div className="battle-info-section">
            <span className="battle-label">
              {battleEnded ? 'BATTLE ENDED' : 'BATTLE MODE'}
            </span>
            <span className="problem-title">{problem.title}</span>
            <div className="battle-live-pills">
              <span className="live-pill stakes-pill">
                Win <span style={{ color: '#34d399' }}>+{stakes.win}</span> / Loss{' '}
                <span style={{ color: '#fda4af' }}>{stakes.loss}</span> pts
              </span>
              <span className="live-pill">
                My Subs: <strong>{mySubmissions}</strong> ({Math.round(myBestScore)}%)
              </span>
              {!isSelfBattle && (
                <span className="live-pill opponent-pill">
                  Opponent: <strong>{oppSubmissions}</strong> subs ({Math.round(oppBestScore)}%)
                </span>
              )}
            </div>
          </div>
          <div className="timer-section">
            {!battleEnded ? (
              <>
                <div className="timer" style={{ color: getTimerColor() }}>
                  <i className="fas fa-clock timer-icon" aria-hidden="true"></i>
                  <span className="timer-value">{formatTime(timeRemaining)}</span>
                </div>
                <button
                  onClick={handleEndOrSurrender}
                  className="end-battle-btn end-battle-btn--danger"
                  disabled={isRunning}
                >
                  {isSelfBattle ? 'End Battle' : 'Surrender'}
                </button>
              </>
            ) : (
              <>
                {battleData && (
                  <button onClick={() => setShowResults(true)} className="end-battle-btn">
                    View Results
                  </button>
                )}
                <button
                  onClick={() => navigate('/battles?tab=all')}
                  className="back-to-battles-btn"
                >
                  Back to Battles
                </button>
              </>
            )}
          </div>
        </div>

        {/* Problem Solving Area */}
        <div className="problem-workspace">
          <div className="left-panel" style={{ width: `${leftPanelWidth}%` }}>
            <ProblemDescription problem={problem} />
          </div>

          <div className="resizer" onMouseDown={handleMouseDown} />

          <div className="right-panel" style={{ width: `${100 - leftPanelWidth}%` }}>
            <CodeEditorPanel
              languages={languages}
              selectedLanguage={selectedLanguage}
              code={code}
              onCodeChange={setCode}
              onLanguageChange={handleLanguageChange}
              onRunCode={handleRunCode}
              onSubmitCode={handleSubmitCode}
              isRunning={isRunning}
              theme="dark"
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
      </div>

      {showResults && battleData && (
        <BattleResultsModal
          battle={battleData}
          currentUserId={currentUserId}
          surrendered={surrendered}
          onClose={() => {
            setShowResults(false);
            navigate('/battles?tab=all');
          }}
        />
      )}
    </div>
  );
};

export default ProblemInBattle;
