import React, { useState, useEffect } from 'react';
import { onlineJudgeService } from '../../../services/onlineJudgeService';
import './SubmissionsChart.css';

interface ChartData {
  accepted: number;
  wrongAnswer: number;
  timeLimit: number;
  runtimeError: number;
  compileError: number;
  total: number;
}

const SubmissionsChart: React.FC = () => {
  const [chartData, setChartData] = useState<ChartData>({
    accepted: 0,
    wrongAnswer: 0,
    timeLimit: 0,
    runtimeError: 0,
    compileError: 0,
    total: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) return;

      const response = await onlineJudgeService.getUserSubmissions(0, 1000, user.userId);
      const data = response.data || response;
      const submissions = data.content || [];

      const stats = submissions.reduce((acc: ChartData, sub: any) => {
        acc.total++;
        switch (sub.status) {
          case 'ACCEPTED':
            acc.accepted++;
            break;
          case 'WRONG_ANSWER':
            acc.wrongAnswer++;
            break;
          case 'TIME_LIMIT_EXCEEDED':
            acc.timeLimit++;
            break;
          case 'RUNTIME_ERROR':
            acc.runtimeError++;
            break;
          case 'COMPILATION_ERROR':
            acc.compileError++;
            break;
        }
        return acc;
      }, {
        accepted: 0,
        wrongAnswer: 0,
        timeLimit: 0,
        runtimeError: 0,
        compileError: 0,
        total: 0
      });

      setChartData(stats);
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPercentage = (value: number) => {
    return chartData.total > 0 ? ((value / chartData.total) * 100).toFixed(1) : '0';
  };

  const getAcceptanceRate = () => {
    return chartData.total > 0 ? ((chartData.accepted / chartData.total) * 100).toFixed(1) : '0';
  };

  if (loading) {
    return <div className="chart-loading">Loading chart...</div>;
  }

  return (
    <div className="submissions-chart">
      <h3>Submission Statistics</h3>
      
      {chartData.total === 0 ? (
        <div className="no-data">
          <p>No submissions yet. Start coding to see your statistics!</p>
        </div>
      ) : (
        <>
          {/* Overall Stats */}
          <div className="chart-overview">
            <div className="stat-box">
              <div className="stat-number">{chartData.total}</div>
              <div className="stat-label">Total Submissions</div>
            </div>
            <div className="stat-box success">
              <div className="stat-number">{getAcceptanceRate()}%</div>
              <div className="stat-label">Acceptance Rate</div>
            </div>
          </div>

          {/* Chart Bars */}
          <div className="chart-bars">
            <div className="chart-item">
              <div className="chart-info">
                <span className="chart-label">
                  <span className="status-dot accepted"></span>
                  Accepted
                </span>
                <span className="chart-value">{chartData.accepted} ({getPercentage(chartData.accepted)}%)</span>
              </div>
              <div className="chart-bar">
                <div 
                  className="chart-fill accepted" 
                  style={{ width: `${getPercentage(chartData.accepted)}%` }}
                ></div>
              </div>
            </div>

            <div className="chart-item">
              <div className="chart-info">
                <span className="chart-label">
                  <span className="status-dot wrong-answer"></span>
                  Wrong Answer
                </span>
                <span className="chart-value">{chartData.wrongAnswer} ({getPercentage(chartData.wrongAnswer)}%)</span>
              </div>
              <div className="chart-bar">
                <div 
                  className="chart-fill wrong-answer" 
                  style={{ width: `${getPercentage(chartData.wrongAnswer)}%` }}
                ></div>
              </div>
            </div>

            <div className="chart-item">
              <div className="chart-info">
                <span className="chart-label">
                  <span className="status-dot time-limit"></span>
                  Time Limit
                </span>
                <span className="chart-value">{chartData.timeLimit} ({getPercentage(chartData.timeLimit)}%)</span>
              </div>
              <div className="chart-bar">
                <div 
                  className="chart-fill time-limit" 
                  style={{ width: `${getPercentage(chartData.timeLimit)}%` }}
                ></div>
              </div>
            </div>

            <div className="chart-item">
              <div className="chart-info">
                <span className="chart-label">
                  <span className="status-dot runtime-error"></span>
                  Runtime Error
                </span>
                <span className="chart-value">{chartData.runtimeError} ({getPercentage(chartData.runtimeError)}%)</span>
              </div>
              <div className="chart-bar">
                <div 
                  className="chart-fill runtime-error" 
                  style={{ width: `${getPercentage(chartData.runtimeError)}%` }}
                ></div>
              </div>
            </div>

            <div className="chart-item">
              <div className="chart-info">
                <span className="chart-label">
                  <span className="status-dot compile-error"></span>
                  Compile Error
                </span>
                <span className="chart-value">{chartData.compileError} ({getPercentage(chartData.compileError)}%)</span>
              </div>
              <div className="chart-bar">
                <div 
                  className="chart-fill compile-error" 
                  style={{ width: `${getPercentage(chartData.compileError)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SubmissionsChart;