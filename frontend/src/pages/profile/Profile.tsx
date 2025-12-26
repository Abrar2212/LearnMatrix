import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import Submissions from '../../components/profile/submission/Submissions';
import SubmissionsChart from '../../components/profile/submission/SubmissionsChart';
import ActionButton from '../../components/button/ActionButton';
import './Profile.css';

const Profile: React.FC = () => {
  const navigate = useNavigate();

  const handleSignOut = () => {
    authService.logout();
    navigate('/');
  };

  return (
    <div className="profile-container">
      <div className="profile-content">
        {/* Navigation Header */}
        <div className="profile-nav">
          <ActionButton
            color="primary"
            variant="outlined"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </ActionButton>
          <ActionButton
            color="secondary"
            variant="outlined"
            onClick={handleSignOut}
          >
            Sign Out
          </ActionButton>
        </div>

        {/* Submissions Section */}
        <div className="submissions-section">
          <SubmissionsChart />
          <Submissions />
        </div>
      </div>
    </div>
  );
};

export default Profile;