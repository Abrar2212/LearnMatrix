import React, { useState, useEffect } from 'react';
import Navbar from '../components/navbar/navbar';
import Submissions from '../components/submission/Submissions';
import SubmissionsChart from '../components/submission/SubmissionsChart';
import { profileService } from '../services/profileService';
import Footer from './home/footer/footer';
import './SubmissionsPage.css';

const SubmissionsPage: React.FC = () => {
  const [stats, setStats] = useState({
    problemsSolved: 0,
    totalSubmissions: 0,
    acceptanceRate: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const profile = await profileService.getCurrentUser();
      if (profile.stats) {
        setStats({
          problemsSolved: profile.stats.problemsSolved || 0,
          totalSubmissions: profile.stats.totalSubmissions || 0,
          acceptanceRate: profile.stats.acceptanceRate || 0,
          easySolved: 0, // Can be enhanced later
          mediumSolved: 0,
          hardSolved: 0,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="submissions-page">
      <Navbar />
      <div className="submissions-container">
        <div className="submissions-header">
          <h1>My Submissions</h1>
          <p>Track your coding progress and performance</p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon solved">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="stat-content">
              <h3>{stats.problemsSolved}</h3>
              <p>Problems Solved</p>
              {stats.totalSubmissions > 0 && (
                <div className="stat-progress">
                  <div
                    className="stat-progress-bar solved"
                    style={{ width: `${Math.min(100, (stats.problemsSolved / 100) * 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon submissions">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div className="stat-content">
              <h3>{stats.totalSubmissions}</h3>
              <p>Total Submissions</p>
              {stats.totalSubmissions > 0 && (
                <div className="stat-progress">
                  <div
                    className="stat-progress-bar submissions"
                    style={{ width: `${Math.min(100, (stats.totalSubmissions / 200) * 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon acceptance">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="stat-content">
              <h3>{stats.acceptanceRate.toFixed(1)}%</h3>
              <p>Acceptance Rate</p>
              <div className="stat-progress">
                <div
                  className="stat-progress-bar acceptance"
                  style={{ width: `${stats.acceptanceRate}%` }}
                />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon streak">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                <path d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
              </svg>
            </div>
            <div className="stat-content">
              <h3>0</h3>
              <p>Current Streak</p>
              <div className="stat-progress">
                <div
                  className="stat-progress-bar streak"
                  style={{ width: '0%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submissions Chart */}
        <div className="chart-section">
          <SubmissionsChart />
        </div>

        {/* Submissions List */}
        <div className="submissions-list-section">
          <Submissions showHeader={true} limit={50} />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SubmissionsPage;
