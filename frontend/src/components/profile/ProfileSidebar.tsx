import React, { forwardRef } from 'react';
import FriendsSection from './FriendsSection';

// Define UserProfile type here if the service file does not exist
export type UserProfile = {
  id: string;
  stats?: {
    problemsSolved: number;
    totalSubmissions: number;
    acceptanceRate: number;
    contestRating?: number;
  };
  skills?: string[];
  company?: string;
  joinedDate: string;
};

type Props = {
  profile: UserProfile;
  isOwnProfile?: boolean;
};

const ProfileSidebar = forwardRef<HTMLDivElement, Props>(({ profile, isOwnProfile = false }, ref) => {
  return (
    <div ref={ref} className="profile-sidebar">
      <FriendsSection userId={profile.id} isOwnProfile={isOwnProfile} />
      
      {profile.stats && (
        <div className="info-card stats-card">
          <h3>Statistics</h3>
          <div className="stats-list">
            <div className="stat-item">
              <div className="stat-header">
                <span className="stat-label">Problems Solved</span>
                <span className="stat-value">{profile.stats.problemsSolved}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min((profile.stats.problemsSolved / 100) * 100, 100)}%` }}></div>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-header">
                <span className="stat-label">Total Submissions</span>
                <span className="stat-value">{profile.stats.totalSubmissions}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min((profile.stats.totalSubmissions / 200) * 100, 100)}%` }}></div>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-header">
                <span className="stat-label">Acceptance Rate</span>
                <span className="stat-value">{profile.stats.acceptanceRate}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill acceptance" style={{ width: `${profile.stats.acceptanceRate}%` }}></div>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-header">
                <span className="stat-label">Contest Rating</span>
                <span className="stat-value">{profile.stats.contestRating || 0}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill rating" style={{ width: `${Math.min((profile.stats.contestRating || 0) / 1000 * 100, 100)}%` }}></div>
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
              <span key={idx} className="skill-badge">{skill}</span>
            ))}
          </div>
        ) : (
          <p className="empty-text">No skills added.</p>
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
        <div className="detail-row">
          <span className="detail-label">Member Since</span>
          <span className="detail-value">{new Date(profile.joinedDate).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
});

export default ProfileSidebar;
