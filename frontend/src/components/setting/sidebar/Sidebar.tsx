import React from 'react';
import './Sidebar.css';

interface NavItem {
  label: string;
}

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (label: string) => void;
  isAdmin?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeItem, onItemClick, isAdmin }) => {
  const handleClick = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    if (onItemClick) {
      onItemClick(label);
    }
  };

  const topNavItems: NavItem[] = [
    { label: 'Dashboard' }
  ];

  const generalItems: NavItem[] = [
    { label: 'Profile' },
    { label: 'Contributor' },
    { label: 'Course' },
    { label: 'Battle History' },
  ];

  const adminItems: NavItem[] = isAdmin ? [
    { label: 'Admin Dashboard' }
  ] : [];

  const supportItems: NavItem[] = [
    { label: 'Report' },
    { label: 'Notification Settings' },
    { label: 'Security Settings' },
    { label: 'Data Vault' }
  ];

  return (
    <div className="settings-sidebar">
      <h2 className="sidebar-title">Profile</h2>
      
      <nav className="sidebar-nav">
        {topNavItems.map((item) => (
          <a
            key={item.label}
            href="#"
            onClick={(e) => handleClick(e, item.label)}
            className={`sidebar-item ${activeItem === item.label ? 'active' : ''}`}
          >
            {item.label}
          </a>
        ))}

        <div className="sidebar-section">
          <div className="sidebar-section-title">General</div>
          {generalItems.map((item) => (
            <a
              key={item.label}
              href="#"
              onClick={(e) => handleClick(e, item.label)}
              className={`sidebar-item ${activeItem === item.label ? 'active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </div>

        {isAdmin && adminItems.length > 0 && (
          <div className="sidebar-section">
            <div className="sidebar-section-title" style={{ color: '#f59e0b' }}>Admin</div>
            {adminItems.map((item) => (
              <a
                key={item.label}
                href="#"
                onClick={(e) => handleClick(e, item.label)}
                className={`sidebar-item ${activeItem === item.label ? 'active' : ''}`}
                style={{ color: '#f59e0b' }}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}

        <div className="sidebar-section">
          <div className="sidebar-section-title">Help & Support</div>
          {supportItems.map((item) => (
            <a
              key={item.label}
              href="#"
              onClick={(e) => handleClick(e, item.label)}
              className={`sidebar-item ${activeItem === item.label ? 'active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
