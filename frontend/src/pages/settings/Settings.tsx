import React from 'react';
import Navbar from '../../components/navbar/navbar';
import '../../components/profile/Profile.css';
import Editprofile from '../../components/setting/editprofile/Editprofile';

const Settings: React.FC = () => {
  return (
    <div className="settings-page-container">
      <Navbar />
      <main style={{ maxWidth: 1200, margin: '24px auto', padding: 24 }}>
        <h1>Settings</h1>
        <Editprofile />
      </main>
    </div>
  );
};

export default Settings;
