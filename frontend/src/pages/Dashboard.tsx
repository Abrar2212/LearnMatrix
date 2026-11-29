import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { authService } from '../services/authService';
import { profileService, UserProfile } from '../services/profileService';
import { onlineJudgeService } from '../services/onlineJudgeService';
import Footer from './home/footer/footer';
import DashboardCharts from '../components/dashboard/DashboardCharts';
import './Dashboard.css';


interface Submission {
  submissionId: number;
  problemTitle: string;
  languageName?: string;
  status: string;
  submittedAt: string;
  score: number;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const recentSubmissions = submissions.slice(0, 5); // newest first from the API
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch profile data
      const profileData = await profileService.getCurrentUser();
      setProfile(profileData);

      // Recent submissions feed both the activity list and the charts.
      // shortcut: charts only see the latest 100 submissions; add a stats endpoint if users submit more in 14 days.
      try {
        const submissionsResponse = await onlineJudgeService.getUserSubmissions(0, 100, Number(profileData.id));
        setSubmissions(submissionsResponse.data?.content || []);
      } catch (err) {
        console.error('Error fetching submissions:', err);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'fa-check-circle';
      case 'WRONG_ANSWER':
        return 'fa-times-circle';
      case 'RUNTIME_ERROR':
        return 'fa-exclamation-triangle';
      case 'TIME_LIMIT_EXCEEDED':
        return 'fa-clock';
      default:
        return 'fa-question-circle';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };


  useEffect(() => {
    // One short, subtle entrance once data is in. Long staggered animations made every visit feel slow.
    if (loading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.dashboard-content > *', { opacity: 0, y: 8, duration: 0.3, stagger: 0.04, ease: 'power2.out' });
    });
    return () => ctx.revert();
  }, [loading]); // Re-run when loading finishes to ensure elements exist

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = profile?.stats || {
    problemsSolved: 0,
    totalSubmissions: 0,
    acceptanceRate: 0,
    contestRating: 0,
    score: 0,
    rank: 1,
    totalBattles: 0,
    battleWins: 0,
    battleLosses: 0,
    battleDraws: 0,
  };



  return (
    <div className="dashboard-container">
      <div className="dashboard-content">

        {/* Welcome Section with Profile Picture */}
        <div className="welcome-section">
          <div className="welcome-header">
            <div className="profile-avatar1">
              {profile?.avatar ? (
                <img src={profile.avatar} alt={profile.username} />
              ) : (
                <div className="avatar-placeholder">
                  <i className="fas fa-user"></i>
                </div>
              )}
            </div>
            <div className="welcome-text">
              <h1>Welcome back, {profile?.username || user?.username || 'User'}!  </h1>
              <p className="welcome-subtitle">
                <i className="fas fa-calendar-alt"></i>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards Grid */}
        <div className="stats-grid">
          <div
            className="stat-card battle-score-card"
            onClick={() => navigate('/leaderboard')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon">
              <i className="fas fa-star"></i>
            </div>
            <div className="stat-content">
              <h3>{stats.score ?? 0} pts</h3>
              <p>Battle Score · Rank #{stats.rank ?? 1}</p>
            </div>
          </div>

          <div
            className="stat-card battle-wins"
            onClick={() => navigate('/battles?tab=all')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon">
              <i className="fas fa-trophy"></i>
            </div>
            <div className="stat-content">
              <h3>{stats.battleWins ?? 0}</h3>
              <p>
                Battle Wins ({stats.battleWins ?? 0}W/{stats.battleLosses ?? 0}L/{stats.battleDraws ?? 0}D)
              </p>
            </div>
          </div>

          <div className="stat-card problems-solved">
            <div className="stat-icon">
              <i className="fas fa-code"></i>
            </div>
            <div className="stat-content">
              <h3>{stats.problemsSolved}</h3>
              <p>Problems Solved</p>
            </div>
          </div>

          <div className="stat-card acceptance-rate">
            <div className="stat-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="stat-content">
              <h3>{stats.acceptanceRate.toFixed(1)}%</h3>
              <p>Acceptance Rate</p>
            </div>
          </div>

          <div className="stat-card total-submissions">
            <div className="stat-icon">
              <i className="fas fa-paper-plane"></i>
            </div>
            <div className="stat-content">
              <h3>{stats.totalSubmissions}</h3>
              <p>Total Submissions</p>
            </div>
          </div>
        </div>

        <DashboardCharts submissions={submissions} />

        {/* Main Content Grid */}
        <div className="dashboard-grid">

          {/* Recent Activity */}
          <div className="dashboard-section recent-activity">
            <div className="section-header">
              <h2>
                <i className="fas fa-history"></i>
                Recent Activity
              </h2>
            </div>
            <div className="activity-list">
              {recentSubmissions.length > 0 ? (
                recentSubmissions.map((submission) => (
                  <div key={submission.submissionId} className="activity-item">
                    <div className={`activity-icon status-${submission.status.toLowerCase()}`}>
                      <i className={`fas ${getStatusIcon(submission.status)}`}></i>
                    </div>
                    <div className="activity-content">
                      <h4>{submission.problemTitle}</h4>
                      <p className="activity-meta">
                        <span className={`status-badge status-${submission.status.toLowerCase()}`}>
                          {submission.status.replace('_', ' ')}
                        </span>
                        <span className="activity-time">
                          <i className="fas fa-clock"></i>
                          {formatDate(submission.submittedAt)}
                        </span>
                      </p>
                    </div>
                    <div className="activity-score">
                      {Math.round(submission.score)}%
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <i className="fas fa-inbox"></i>
                  <p>No recent submissions</p>
                  <button onClick={() => navigate('/online-judge')} className="action-btn">
                    Start Solving
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="dashboard-section quick-actions">
            <div className="section-header">
              <h2>
                <i className="fas fa-bolt"></i>
                Quick Actions
              </h2>
            </div>
            <div className="actions-grid">
              <button onClick={() => navigate('/online-judge')} className="action-card">
                <i className="fas fa-code"></i>
                <span>Solve Problems</span>
              </button>
              <button onClick={() => navigate('/battles')} className="action-card">
                <i className="fas fa-gamepad"></i>
                <span>Start Battle</span>
              </button>
              <button onClick={() => navigate('/leaderboard')} className="action-card">
                <i className="fas fa-trophy"></i>
                <span>Leaderboard</span>
              </button>
              <button onClick={async () => {
                try {
                  const user = await profileService.getCurrentUser();
                  navigate(`/profile?userId=${user.id}`);
                } catch {
                  navigate('/profile');
                }
              }} className="action-card">
                <i className="fas fa-user"></i>
                <span>View Profile</span>
              </button>
              <button onClick={() => navigate('/forum')} className="action-card">
                <i className="fas fa-users"></i>
                <span>Community</span>
              </button>
              <button onClick={() => navigate('/submissions')} className="action-card">
                <i className="fas fa-list"></i>
                <span>My Submissions</span>
              </button>
              <button onClick={() => navigate('/settings')} className="action-card">
                <i className="fas fa-cog"></i>
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="feature-cards">
          <div className="feature-card" onClick={() => navigate('/online-judge')}>
            <div className="feature-icon">
              <i className="fas fa-laptop-code"></i>
            </div>
            <h3>Online Judge</h3>
            <p>Practice coding problems and improve your skills</p>
            <button className="feature-btn">
              Start Coding <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          <div className="feature-card" onClick={() => navigate('/battles')}>
            <div className="feature-icon">
              <i className="fas fa-gamepad"></i>
            </div>
            <h3>Code Battles</h3>
            <p>Challenge friends and compete in real-time</p>
            <button className="feature-btn">
              Join Battle <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          <div className="feature-card" onClick={() => navigate('/forum')}>
            <div className="feature-icon">
              <i className="fas fa-comments"></i>
            </div>
            <h3>Community</h3>
            <p>Connect with other developers and share knowledge</p>
            <button className="feature-btn">
              Explore <i className="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}
