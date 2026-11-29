import { forwardRef } from 'react';
import FriendsSection from './FriendsSection';

export type ProfileTabKey = 'posts' | 'overview' | 'submissions' | 'battles' | 'connections';

export type UserProfile = {
  id: string;
  stats?: {
    problemsSolved: number;
    totalSubmissions: number;
    acceptanceRate: number;
    contestRating?: number;
    score?: number;
    totalXp?: number;
    rank?: number;
    totalBattles?: number;
    battleWins?: number;
    battleLosses?: number;
    battleDraws?: number;
  };
  skills?: string[];
  company?: string;
  location?: string;
  joinedDate: string;
};

type Props = {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onSelectTab?: (tab: ProfileTabKey) => void;
};

const ProfileSidebar = forwardRef<HTMLDivElement, Props>(
  ({ profile, isOwnProfile = false, onSelectTab }, ref) => {
    const score = profile.stats?.score ?? profile.stats?.contestRating ?? 0;
    const rank = profile.stats?.rank;
    const wins = profile.stats?.battleWins ?? 0;
    const losses = profile.stats?.battleLosses ?? 0;
    const draws = profile.stats?.battleDraws ?? 0;
    const totalBattles = profile.stats?.totalBattles ?? wins + losses + draws;

    return (
      <div ref={ref} className="profile-sidebar">
        <FriendsSection
          userId={profile.id}
          isOwnProfile={isOwnProfile}
          onViewAll={onSelectTab ? () => onSelectTab('connections') : undefined}
        />

        {profile.stats && (
          <div className="info-card stats-card">
            <h3>Statistics</h3>
            <div className="stats-list">
              <div className="stat-item">
                <div className="stat-header">
                  <span className="stat-label">
                    Battle Score {rank ? `(Rank #${rank})` : ''}
                  </span>
                  <span
                    className="stat-value"
                    style={{
                      color: score < 0 ? '#be123c' : '#09090b',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {score} pts
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill rating"
                    style={{ width: `${Math.max(0, Math.min((score / 500) * 100, 100))}%` }}
                  ></div>
                </div>
              </div>

              <div className="stat-item">
                <div className="stat-header">
                  <span className="stat-label">Battle Record ({totalBattles})</span>
                  <span
                    className="stat-value"
                    style={{ fontSize: '0.92rem', fontFamily: 'var(--font-mono)' }}
                  >
                    <span style={{ color: '#047857' }}>{wins}W</span> ·{' '}
                    <span style={{ color: '#be123c' }}>{losses}L</span> ·{' '}
                    <span style={{ color: '#b45309' }}>{draws}D</span>
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill acceptance"
                    style={{
                      width: `${totalBattles > 0 ? Math.min((wins / totalBattles) * 100, 100) : 0}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="stat-item">
                <div className="stat-header">
                  <span className="stat-label">Problems Solved</span>
                  <span className="stat-value">{profile.stats.problemsSolved}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min((profile.stats.problemsSolved / 100) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="stat-item">
                <div className="stat-header">
                  <span className="stat-label">Total Submissions</span>
                  <span className="stat-value">{profile.stats.totalSubmissions}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min((profile.stats.totalSubmissions / 200) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="stat-item">
                <div className="stat-header">
                  <span className="stat-label">Acceptance Rate</span>
                  <span className="stat-value" style={{ color: '#047857' }}>
                    {profile.stats.acceptanceRate}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill acceptance"
                    style={{ width: `${profile.stats.acceptanceRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="info-card skills-card">
          <h3>Skills</h3>
          {profile.skills && profile.skills.length > 0 ? (
            <div className="skills-container">
              {profile.skills.map((skill, idx) => (
                <span key={idx} className="skill-badge">
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="empty-text">No skills added yet.</p>
          )}
        </div>

        <div className="info-card details-card">
          <h3>Info</h3>
          {profile.company && (
            <div className="detail-row">
              <span className="detail-label">Company</span>
              <span className="detail-value">{profile.company}</span>
            </div>
          )}
          {profile.location && (
            <div className="detail-row">
              <span className="detail-label">Location</span>
              <span className="detail-value">{profile.location}</span>
            </div>
          )}
          <div className="detail-row">
            <span className="detail-label">Member Since</span>
            <span className="detail-value">
              {new Date(profile.joinedDate).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
);

export default ProfileSidebar;
