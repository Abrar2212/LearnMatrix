import React, { useState, useEffect } from 'react';

import Navbar from '../../components/navbar/navbar';
import Sidebar from '../../components/setting/sidebar/Sidebar';
import ProfileCard from '../../components/profile/ProfileCard';
import ProfileForm from '../../components/setting/ProfileForm/ProfileForm';
import ContributorPanel from '../../components/setting/ContributorPanel';
import AdminDashboard from '../admin/AdminDashboard';
import { profileService } from '../../services/profileService';
import './Settings.css';

const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('Profile');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const user = await profileService.getCurrentUser();
      setIsAdmin(!!user?.isAdmin);
    } catch (error) {
      console.error('Failed to check admin status', error);
    }
  };
  const [alertVariant, setAlertVariant] = useState<'success' | 'danger' | null>(null);

  useEffect(() => {
    if (!alertVariant) return;
    const timer = setTimeout(() => setAlertVariant(null), 5000);
    return () => clearTimeout(timer);
  }, [alertVariant]);

  const renderContent = () => {
    switch (activeSection) {
      case 'Profile':
        return (
          <div className="profile-settings-layout">
            <div className="profile-card-container">
              <ProfileCard />
            </div>
            <div className="profile-form-container">
              <ProfileForm onAlert={setAlertVariant} />
            </div>
          </div>
        );
      case 'Dashboard':
        return <div className="settings-placeholder">Dashboard Settings - Coming Soon</div>;
      case 'Admin Dashboard':
        return <AdminDashboard />;
      case 'Contributor':
        return <ContributorPanel />;
      case 'Theme':
        return <div className="settings-placeholder">Theme Settings - Coming Soon</div>;
      case 'History':
        return <div className="settings-placeholder">History - Coming Soon</div>;
      case 'Billing History':
        return <div className="settings-placeholder">Billing History - Coming Soon</div>;
      case 'Complain':
        return <div className="settings-placeholder">Complain - Coming Soon</div>;
      case 'Report':
        return <div className="settings-placeholder">Report - Coming Soon</div>;
      case 'Notification Settings':
        return <div className="settings-placeholder">Notification Settings - Coming Soon</div>;
      case 'Security Settings':
        return <div className="settings-placeholder">Security Settings - Coming Soon</div>;
      case 'Data Vault':
        return <div className="settings-placeholder">Data Vault - Coming Soon</div>;
      default:
        return <div className="settings-placeholder">Select an option from the sidebar</div>;
    }
  };

  return (
    <div className="settings-page-container">
      <Navbar />
      {alertVariant && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '16px',
          zIndex: 9999,
          width: 'auto',
          maxWidth: '560px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: alertVariant === 'success' ? '#d4edda' : '#f8d7da',
            border: `1px solid ${alertVariant === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
            color: alertVariant === 'success' ? '#155724' : '#721c24',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}>
            <div style={{ flex: 1 }}>
              {alertVariant === 'success'
                ? 'Profile updated successfully!'
                : 'Failed to update profile. Please try again.'}
            </div>
            <button
              aria-label="Close alert"
              onClick={() => setAlertVariant(null)}
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                padding: '4px 8px',
                fontSize: '20px',
                lineHeight: 1,
                color: 'inherit',
                fontWeight: 'bold'
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
      <main className="settings-main">
        <div className="settings-container">
          <Sidebar activeItem={activeSection} onItemClick={setActiveSection} isAdmin={isAdmin} />
          <div className="settings-content">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
