import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/navbar/navbar';
import ProblemDescription from '../../components/online-judge/ProblemDescription';
import CodeEditorPanel from '../../components/online-judge/CodeEditorPanel';
import OutputPanel from '../../components/online-judge/OutputPanel';
import BattleResultsModal from '../battle/BattleResultsModal';
import { onlineJudgeService, ProblemDetail } from '../../services/onlineJudgeService';
import battleService, { Battle } from '../../services/battleService';
import { authService } from '../../services/authService';
import { useCodeEditor } from '../../hooks/useCodeEditor';
import { useResizablePanels } from '../../hooks/useResizablePanels';
import './ProblemInBattle.css';

// Helper to get current user ID
const getCurrentUserId = (): number | undefined => {
  const user = authService.getCurrentUser();
  return user?.userId;
};

const ProblemInBattle: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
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
  const [finalResult, setFinalResult] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);
  const [battleData, setBattleData] = useState<Battle | null>(null);
  const timerRef = useRef<number | null>(null);
  const pollingRef = useRef<number | null>(null);

  const { languages, selectedLanguage, code, setCode, handleLanguageChange } = useCodeEditor();
  const {
    outputHeight,
    leftPanelWidth,
    handleMouseDown,
    handleVerticalDividerMouseDown,
  } = useResizablePanels();

  useEffect(() => {
    loadProblem();
    initializeBattle();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [slug]);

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

  const initializeBattle = () => {
    const battleIdStr = localStorage.getItem('battleId');
    const timeLimitStr = localStorage.getItem('timeLimit');
    const startTimeStr = localStorage.getItem('startTime');

    if (!battleIdStr || !timeLimitStr || !startTimeStr) {
      alert('Battle information not found');
      navigate('/battles');
      return;
    }

    setBattleId(parseInt(battleIdStr));
    const timeLimit = parseInt(timeLimitStr);
    const startTime = new Date(startTimeStr);
    const elapsed = Math.floor((Date.now() - startTime.getTime()) / 1000);
    const remaining = Math.max(0, timeLimit * 60 - elapsed);
    
    setTimeRemaining(remaining);

    // Start polling for battle status
    startBattlePolling(parseInt(battleIdStr));

    // Start countdown timer
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startBattlePolling = (battleId: number) => {
    // Poll every 2 seconds to check if battle is completed
    pollingRef.current = setInterval(async () => {
      try {
        const battle = await battleService.getBattle(battleId);
        if (battle.status === 'COMPLETED') {
          // Battle ended by opponent or auto-win
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
          }
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          setBattleData(battle);
          setShowResults(true);
          setBattleEnded(true);
        }
      } catch (error) {
        console.error('Error polling battle status:', error);
      }
    }, 2000);
  };

  const handleTimeUp = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Prevent multiple calls
    if (battleEnded) return;
    setBattleEnded(true);
    
    const currentBattleId = battleId;
    
    // Clear localStorage immediately
    localStorage.removeItem('battleMode');
    localStorage.removeItem('battleId');
    localStorage.removeItem('timeLimit');
    localStorage.removeItem('startTime');
    
    if (problem && currentBattleId && selectedLanguage && code.trim()) {
      try {
        setOutput('⏰ TIME\'S UP! Submitting your code...');
        
        // Submit and get result
        const result = await onlineJudgeService.submitCode({
          problemId: problem.problemId,
          languageId: selectedLanguage.languageId,
          sourceCode: code,
          userId: getCurrentUserId(),
        });
        
        // Save to battle submissions with the result from online judge
        await battleService.submitBattleCode({
          battleId: currentBattleId,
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
        
        // End the battle - this will set status to COMPLETED
        await battleService.endBattle(currentBattleId);
        
        const passed = result.testCasesPassed || 0;
        const total = result.totalTestCases || 1;
        const score = (passed / total) * 100;
        
        setOutput(`⏰ TIME'S UP!\n\n` +
          `Status: ${result.status}\n` +
          `Test Cases: ${passed}/${total} passed\n` +
          `Score: ${score.toFixed(0)}%\n\n` +
          `Redirecting to battles page...`
        );
        
        // Redirect to battles page after 2 seconds
        setTimeout(() => {
          navigate('/battles?tab=all');
        }, 2000);
        
      } catch (error) {
        console.error('Failed to submit battle code:', error);
        // Still try to end the battle even if submission failed
        try {
          await battleService.endBattle(currentBattleId);
        } catch (e) {
          console.error('Failed to end battle:', e);
        }
        setOutput('⏰ TIME\'S UP!\n\nFailed to submit code.\n\nRedirecting to battles page...');
        setTimeout(() => {
          navigate('/battles?tab=all');
        }, 2000);
      }
    } else {
      // No code to submit, just end the battle
      if (currentBattleId) {
        try {
          await battleService.endBattle(currentBattleId);
        } catch (e) {
          console.error('Failed to end battle:', e);
        }
      }
      setOutput('⏰ TIME\'S UP!\n\nNo code submitted.\n\nRedirecting to battles page...');
      setTimeout(() => {
        navigate('/battles?tab=all');
      }, 2000);
    }
  };

  const handleEndBattle = async () => {
    const confirmed = window.confirm('Are you sure you want to end this battle?');
    
    if (!confirmed) return;

    // Save battleId before clearing anything
    const currentBattleId = battleId;
    console.log('Ending battle with ID:', currentBattleId);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setBattleEnded(true);

    // Clear localStorage
    localStorage.removeItem('battleMode');
    localStorage.removeItem('battleId');
    localStorage.removeItem('timeLimit');
    localStorage.removeItem('startTime');

    if (problem && currentBattleId && selectedLanguage && code.trim()) {
      try {
        setIsRunning(true);
        setOutput('Submitting final code...');
        
        // Submit and get result
        const result = await onlineJudgeService.submitCode({
          problemId: problem.problemId,
          languageId: selectedLanguage.languageId,
          sourceCode: code,
          userId: getCurrentUserId(),
        });
        
        // Save to battle submissions with the result from online judge
        await battleService.submitBattleCode({
          battleId: currentBattleId,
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
        
        // End battle and update status to COMPLETED
        console.log('Calling endBattle API for battle:', currentBattleId);
        const endedBattle = await battleService.endBattle(currentBattleId);
        console.log('Battle ended with status:', endedBattle.status);
        
        // Show final result
        setFinalResult(result);
        setSubmissionResult(result);
        
        const passed = result.testCasesPassed || 0;
        const total = result.totalTestCases || 1;
        const score = (passed / total) * 100;
        
        setOutput(`🏁 BATTLE ENDED!\n\n` +
          `Status: ${result.status}\n` +
          `Test Cases: ${passed}/${total} passed\n` +
          `Score: ${score.toFixed(0)}%\n` +
          `Execution Time: ${result.executionTime || 0}ms\n` +
          `Memory Used: ${result.memoryUsed || 0}KB\n` +
          (result.errorMessage ? `\nError: ${result.errorMessage}` : '') +
          `\n\n⏳ Redirecting to battles...`
        );
        
        // Redirect to battles page after 2 seconds
        setTimeout(() => {
          navigate('/battles?tab=all');
        }, 2000);
      } catch (error: any) {
        console.error('Failed to end battle:', error);
        // Try to end battle even if submission failed
        try {
          await battleService.endBattle(currentBattleId);
        } catch (e) {
          console.error('Also failed to end battle:', e);
        }
        setOutput(`Battle ended. Error: ${error.message || 'Failed to submit'}\n\n⏳ Redirecting to battles...`);
        setTimeout(() => {
          navigate('/battles?tab=all');
        }, 2000);
      } finally {
        setIsRunning(false);
      }
    } else {
      // No code to submit, just end the battle
      setOutput('🏁 BATTLE ENDED!\n\nNo code submitted.\n\n⏳ Redirecting to battles...');
      if (currentBattleId) {
        try {
          console.log('Ending battle without submission:', currentBattleId);
          await battleService.endBattle(currentBattleId);
        } catch (e) {
          console.error('Failed to end battle:', e);
        }
      }
      // Redirect to battles page after 2 seconds
      setTimeout(() => {
        navigate('/battles?tab=all');
      }, 2000);
    }
  };
  const handleRunCode = async () => {
    if (!problem || !selectedLanguage || battleEnded) return;
    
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
      
      setOutput(`Status: ${result.status}\n` +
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
    if (!problem || !battleId || !selectedLanguage || battleEnded) return;

    setIsRunning(true);
    setOutput('Submitting...');

    try {
      // Submit to online judge and get result
      const result = await onlineJudgeService.submitCode({
        problemId: problem.problemId,
        languageId: selectedLanguage.languageId,
        sourceCode: code,
        userId: getCurrentUserId(),
      });
      
      // Also save to battle submissions with the result
      await battleService.submitBattleCode({
        battleId,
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
      
      const passed = result.testCasesPassed || 0;
      const total = result.totalTestCases || 1;
      const score = (passed / total) * 100;
      const isAccepted = result.status === 'ACCEPTED' || score === 100;
      
      let outputText = `📝 SUBMISSION RESULT\n\n` +
        `Status: ${result.status}\n` +
        `Test Cases: ${passed}/${total} passed\n` +
        `Score: ${score.toFixed(0)}%\n` +
        `Execution Time: ${result.executionTime || 0}ms\n` +
        `Memory Used: ${result.memoryUsed || 0}KB\n`;
      
      if (result.errorMessage) {
        outputText += `\nError: ${result.errorMessage}`;
      }
      
      // If 100% accepted, auto-end battle
      if (isAccepted) {
        outputText += `\n\n🎉 CONGRATULATIONS! All test cases passed!\n` +
          `Battle will end automatically...`;
        setOutput(outputText);
        
        // Stop timer
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        
        // End battle
        setTimeout(async () => {
          try {
            await battleService.endBattle(battleId);
            setBattleEnded(true);
            setFinalResult(result);
            setOutput(outputText + `\n\n🏆 BATTLE COMPLETED! You solved the problem!`);
            
            localStorage.removeItem('battleMode');
            localStorage.removeItem('battleId');
            localStorage.removeItem('timeLimit');
            localStorage.removeItem('startTime');
          } catch (e) {
            console.error('Failed to end battle:', e);
          }
        }, 1500);
      } else {
        outputText += `\n\nKeep trying! You have ${formatTime(timeRemaining)} remaining.`;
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
    if (timeRemaining > 300) return '#10b981'; // green
    if (timeRemaining > 60) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="loading-container">Loading problem...</div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="error-container">Problem not found</div>
      </div>
    );
  }

  return (
    <div className="battle-page">
      <Navbar />
      <div className="battle-container">
        {/* Battle Timer Header */}
        <div className="battle-timer-header" style={{ borderTopColor: battleEnded ? '#10b981' : getTimerColor() }}>
          <div className="battle-info-section">
            <span className="battle-label">{battleEnded ? '🏁 BATTLE ENDED' : '⚔️ BATTLE MODE'}</span>
            <span className="problem-title">{problem.title}</span>
          </div>
          <div className="timer-section">
            {!battleEnded ? (
              <>
                <div className="timer" style={{ color: getTimerColor() }}>
                  <span className="timer-icon">⏱️</span>
                  <span className="timer-value">{formatTime(timeRemaining)}</span>
                </div>
                <button onClick={handleEndBattle} className="end-battle-btn" disabled={isRunning}>
                  End Battle
                </button>
              </>
            ) : (
              <button onClick={() => navigate('/battles?tab=all')} className="back-to-battles-btn">
                Back to Battles
              </button>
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
          currentUserId={getCurrentUserId() || 0}
          onClose={() => {
            setShowResults(false);
            navigate('/battles');
          }}
        />
      )}
    </div>
  );
};

export default ProblemInBattle;
