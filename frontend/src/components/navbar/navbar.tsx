import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authService } from '../../services/authService';
import { profileService } from '../../services/profileService';
import { chatService } from '../../services/chatService';
import { socketService } from '../../services/socketService';
import Search from './Search';
import FriendNotifications from '../friends/FriendNotifications';
import './navbar.css';

export default function Navbar() {
  const [openNav, setOpenNav] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchCurrentUserId = async () => {
      try {
        const user = await profileService.getCurrentUser();
        setCurrentUserId(user.id);

        // Fetch unread count
        const count = await chatService.getUnreadCount(user.username);
        setUnreadCount(count);
      } catch (err) {
        console.error('Failed to get current user ID:', err);
      }
    };
    fetchCurrentUserId();

    // Listen for custom unread count update event
    const handleUnreadCountUpdate = async () => {
      try {
        const user = authService.getCurrentUser();
        if (user) {
          const count = await chatService.getUnreadCount(user.username);
          setUnreadCount(count);
        }
      } catch (err) {
        console.error('Failed to refresh unread count:', err);
      }
    };

    // Connect to WebSocket globally
    const user = authService.getCurrentUser();
    if (user) {
      socketService.connect(user.username, authService.getToken());
    }

    window.addEventListener('unreadCountUpdate', handleUnreadCountUpdate);

    // Poll for unread count every 30 seconds as backup
    const interval = setInterval(handleUnreadCountUpdate, 30000);

    return () => {
      window.removeEventListener('unreadCountUpdate', handleUnreadCountUpdate);
      clearInterval(interval);
      // Don't disconnect here to avoid breaking chat page? 
      // Actually, if we navigate away, Navbar stays mounted?
      // Navbar is usually top level.
    };
  }, []);

  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 960) {
        setOpenNav(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSignOut = () => {
    authService.logout();
    navigate('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Search:", searchQuery);
      // Add search functionality here
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="navbar">
      {/* Brand */}
      <a
        href="#"
        onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}
        className="navbar-brand"
      >
        LearnMatrix
      </a>

      {/* Desktop Nav Links */}
      <div className="navbar-links">
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}
          className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
        >
          Dashboard
        </a>
          <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (currentUserId) {
              navigate(`/profile?userId=${currentUserId}`);
            } else {
              navigate('/profile');
            }
          }}
          className={`navbar-link ${location.pathname === '/profile' ? 'active' : ''}`}
        >
          Profile
        </a>
     
      
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/online-judge'); }}
          className={`navbar-link ${isActive('/online-judge') ? 'active' : ''}`}
        >
          Online Judge
        </a>
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/submissions'); }}
          className={`navbar-link ${isActive('/submissions') ? 'active' : ''}`}
        >
          Submissions
        </a>
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/battles'); }}
          className={`navbar-link ${isActive('/battles') ? 'active' : ''}`}
        >
          Battles
        </a>
          <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/chat'); }}
          className={`navbar-link ${isActive('/chat') ? 'active' : ''}`}
        >
          Chat
          {unreadCount > 0 && <span className="unread-count-badge">{unreadCount}</span>}
        </a>
      
           <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/forum'); }}
          className={`navbar-link ${isActive('/forum') ? 'active' : ''}`}
        >
          Forum
        </a>
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/settings'); }}
          className={`navbar-link ${isActive('/settings') ? 'active' : ''}`}
        >
          Settings
        </a>
      </div>

      {/* Right Section: Search + Notifications + Sign Out */}
      <div className="navbar-right">
        {/* Animated Search Bar */}
        <Search
          value={searchQuery}
          onChange={setSearchQuery}
          onSubmit={handleSearch}
        />

        {/* Friend Notifications */}
        <FriendNotifications />

        {/* Sign Out Button */}
        <button className="signout-btn" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>

      {/* Mobile Menu Toggle */}
      <button
        className="mobile-toggle"
        onClick={() => setOpenNav(!openNav)}
        aria-label="Toggle menu"
      >
        {openNav ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="menu-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="menu-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {/* Mobile Nav */}
      {openNav && (
        <div className="mobile-nav">
          <form onSubmit={handleSearch} className="mobile-search">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="mobile-search-input"
            />
          </form>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/dashboard'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/dashboard') ? 'active' : ''}`}
          >
            Dashboard
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/forum'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/forum') ? 'active' : ''}`}
          >
            Forum
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/chat'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/chat') ? 'active' : ''}`}
          >
            Chat
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/online-judge'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/online-judge') ? 'active' : ''}`}
          >
            Online Judge
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/submissions'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/submissions') ? 'active' : ''}`}
          >
            Submissions
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/battles'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/battles') ? 'active' : ''}`}
          >
            Battles
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (currentUserId) {
                navigate(`/profile?userId=${currentUserId}`);
              } else {
                navigate('/profile');
              }
              setOpenNav(false);
            }}
            className={`mobile-link ${location.pathname === '/profile' ? 'active' : ''}`}
          >
            Profile
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('/settings'); setOpenNav(false); }}
            className={`mobile-link ${isActive('/settings') ? 'active' : ''}`}
          >
            Settings
          </a>
          <button className="mobile-signout" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}
