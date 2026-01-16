import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { authService } from '../services/authService';
import { profileService, UserProfile } from '../services/profileService';
import { onlineJudgeService } from '../services/onlineJudgeService';
import Navbar from '../components/navbar/navbar';
import Footer from './home/footer/footer';
import './Dashboard.css';

gsap.registerPlugin(ScrollTrigger);

interface Submission {
  submissionId: number;
  problemTitle: string;
  status: string;
  submittedAt: string;
  score: number;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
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

      // Fetch recent submissions
      try {
        const submissionsResponse = await onlineJudgeService.getUserSubmissions(0, 5, Number(profileData.id));
        const submissions = submissionsResponse.data?.content || [];
        setRecentSubmissions(submissions);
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
    // Initial animations
    let ctx: gsap.Context;

    // Small delay to ensure DOM is fully rendered and layout is settled
    const timer = setTimeout(() => {
      ctx = gsap.context(() => {
        // Welcome Section Animation
        gsap.from('.welcome-section', {
          y: 30,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        });

        // Profile Avatar Pop
        gsap.from('.profile-avatar1', {
          scale: 0.5,
          opacity: 0,
          duration: 0.8,
          delay: 0.3,
          ease: 'back.out(1.7)'
        });

        // Stats Cards - using batch
        gsap.set('.stat-card', { y: 50, autoAlpha: 0 });
        ScrollTrigger.batch('.stat-card', {
          start: 'top 95%',
          onEnter: batch => gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            stagger: 0.1,
            duration: 0.8,
            ease: 'power3.out',
            overwrite: true
          }),
          once: true
        });

        // Quick Actions - using batch
        gsap.set('.action-card', { scale: 0.9, autoAlpha: 0 });
        ScrollTrigger.batch('.action-card', {
          start: 'top 95%',
          onEnter: batch => gsap.to(batch, {
            autoAlpha: 1,
            scale: 1,
            stagger: 0.05,
            duration: 0.5,
            ease: 'power2.out',
            overwrite: true
          }),
          once: true
        });

        // Activity Feed Slide In
        gsap.set('.activity-item', { x: -20, autoAlpha: 0 });
        ScrollTrigger.batch('.activity-item', {
          start: 'top 95%',
          onEnter: batch => gsap.to(batch, {
            autoAlpha: 1,
            x: 0,
            stagger: 0.1,
            duration: 0.5,
            ease: 'power2.out',
            overwrite: true
          }),
          once: true
        });

        // Dashboard Sections Fade In
        gsap.from('.dashboard-section', {
          y: 30,
          opacity: 0,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power3.out',
          delay: 0.6
        });

        ScrollTrigger.refresh();
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (ctx) ctx.revert();
    };
  }, [loading]); // Re-run when loading finishes to ensure elements exist

  if (loading) {
    return (
      <div className="dashboard-container">
        <Navbar />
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
    contestRating: 0
  };



  return (
    <div className="dashboard-container">
      <Navbar />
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

          <div className="stat-card battle-wins">
            <div className="stat-icon">
              <i className="fas fa-trophy"></i>
            </div>
            <div className="stat-content">
              <h3>{stats.contestRating || 0}</h3>
              <p>Battle Wins</p>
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
                <i className="fas fa-swords"></i>
                <span>Start Battle</span>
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
              <button onClick={() => navigate('/community')} className="action-card">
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

          <div className="feature-card" onClick={() => navigate('/community')}>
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
