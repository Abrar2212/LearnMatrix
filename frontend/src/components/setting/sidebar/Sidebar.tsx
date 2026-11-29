import React from 'react';
import './Sidebar.css';

interface NavItem {
  label: string;
  icon: string;
}

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (label: string) => void;
  isAdmin?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeItem, onItemClick, isAdmin }) => {
  const handleClick = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    onItemClick?.(label);
  };

  const generalItems: NavItem[] = [
    { label: 'Profile', icon: 'fas fa-id-badge' },
    { label: 'Connections', icon: 'fas fa-user-group' },
    { label: 'Battle History', icon: 'fas fa-trophy' },
    { label: 'Contributor', icon: 'fas fa-code-branch' },
  ];

  if (isAdmin) {
    generalItems.push({ label: 'Admin Dashboard', icon: 'fas fa-shield-halved' });
  }

  return (
    <aside className="settings-sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-eyebrow">Workspace</span>
        <h2 className="sidebar-title">Account & Profile</h2>
      </div>

      <nav className="sidebar-nav" aria-label="Settings sections">
        <div className="sidebar-section">
          <div className="sidebar-section-title">Sections</div>
          {generalItems.map((item) => (
            <a
              key={item.label}
              href="#"
              onClick={(e) => handleClick(e, item.label)}
              className={`settings-nav-item ${activeItem === item.label ? 'active' : ''}`}
            >
              <i className={item.icon} aria-hidden="true"></i>
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
