import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleSignOut = () => {
    authService.logout();
    navigate('/');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">LearnMatrix Dashboard</h1>
          <button className="sign-out-btn" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>

        {/* Welcome Section */}
        <div className="welcome-section">
          <h2 className="welcome-title">
            Welcome, {user?.username || 'User'}!
          </h2>
          <p className="welcome-text">
            You are successfully logged in.
          </p>
          <p className="email-text">
            Email: {user?.email || 'N/A'}
          </p>
        </div>

        {/* Dashboard Content */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3 className="card-title">My Courses</h3>
            <p className="card-text">Coming soon...</p>
          </div>

          <div className="dashboard-card">
            <h3 className="card-title">My Progress</h3>
            <p className="card-text">Coming soon...</p>
          </div>

          <div className="dashboard-card">
            <h3 className="card-title">Achievements</h3>
            <p className="card-text">Coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
