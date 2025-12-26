import React from 'react';

interface TestResult {
  testCaseNumber: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
}

interface SubmissionResult {
  status: string;
  testCasesPassed: number;
  totalTestCases: number;
  executionTime?: number;
  memoryUsed?: number;
  score?: number;
  errorMessage?: string;
  compileOutput?: string;
  testResults?: TestResult[];
}

interface OutputPanelProps {
  output: string;
  outputHeight: number;
  submissionResult: SubmissionResult | null;
  selectedTestCase: number;
  onResizeHandleMouseDown: (e: React.MouseEvent) => void;
  onTestCaseSelect: (index: number) => void;
}

const OutputPanel: React.FC<OutputPanelProps> = ({
  output,
  outputHeight,
  submissionResult,
  selectedTestCase,
  onResizeHandleMouseDown,
  onTestCaseSelect,
}) => {
  return (
    output && (
      <div 
        className="output-section"
        style={{ maxHeight: `${outputHeight}px` }}
      >
        <div 
          className="output-resize-handle"
          onMouseDown={onResizeHandleMouseDown}
        ></div>
        
        {(!submissionResult?.testResults || submissionResult.status === 'ERROR' || submissionResult.status === 'COMPILATION_ERROR') && (
          <div className="output-text">
            <pre>{output}</pre>
          </div>
        )}
        
        {submissionResult && submissionResult.testResults && submissionResult.testResults.length > 0 && submissionResult.status !== 'ERROR' && submissionResult.status !== 'COMPILATION_ERROR' && (
          <div className="test-result-container">
            <div className="test-tabs-header">
              <div className="test-tab-group">
                {submissionResult.testResults.map((testCase: TestResult, index: number) => (
                  <button
                    key={index}
                    className={`test-case-tab ${selectedTestCase === index ? 'active' : ''} ${testCase.passed ? 'passed' : 'failed'}`}
                    onClick={() => onTestCaseSelect(index)}
                  >
                    Case {testCase.testCaseNumber}
                  </button>
                ))}
              </div>
            </div>

            {submissionResult.testResults[selectedTestCase] && (
              <div className="test-case-display">
                <div className="test-detail-item">
                  <div className="test-detail-label">Input:</div>
                  <pre className="test-detail-content">{submissionResult.testResults[selectedTestCase].input}</pre>
                </div>

                <div className="test-detail-item">
                  <div className="test-detail-label">Expected Output:</div>
                  <pre className="test-detail-content">{submissionResult.testResults[selectedTestCase].expectedOutput}</pre>
                </div>

                <div className="test-detail-item">
                  <div className="test-detail-label">Actual Output:</div>
                  <pre className="test-detail-content">{submissionResult.testResults[selectedTestCase].actualOutput}</pre>
                </div>

                <div className={`test-status ${submissionResult.testResults[selectedTestCase].passed ? 'passed' : 'failed'}`}>
                  {submissionResult.testResults[selectedTestCase].passed ? '✓ PASSED' : '✗ FAILED'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  );
};

export default OutputPanel;
