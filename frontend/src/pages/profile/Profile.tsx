import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profileService, UserProfile } from '../../services/profileService';
// SuccessButton removed from this file (edit button removed)
import PostModal from '../../components/post/PostModal';
import AddFriendButton from '../../components/friends/AddFriendButton';


import PostsList from '../../components/profile/PostsList';
import PostComposer from '../../components/post/PostComposer';
import ProfileSidebar from '../../components/profile/ProfileSidebar';
import Footer from '../home/footer/footer';
import '../../components/profile/Profile.css';

gsap.registerPlugin(ScrollTrigger);



const Profile: React.FC = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('userId');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postsRefreshSignal, setPostsRefreshSignal] = useState(0);
  const [isOwnProfile, setIsOwnProfile] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const headerRef = useRef<HTMLDivElement>(null);
  const profileCardRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);


  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch profile based on userId parameter or current user
      const data = userId
        ? await profileService.getUserProfile(userId)
        : await profileService.getCurrentUser();

      const safeProfile = {
        ...data,
        stats: data.stats || {
          problemsSolved: 0,
          totalSubmissions: 0,
          acceptanceRate: 0,
          contestRating: 0,
        },
      };
      setProfile(safeProfile);
      // setEditedProfile(safeProfile); // Removed as editing is removed

      // Check if viewing own profile and store current user ID
      const currentUser = await profileService.getCurrentUser();
      setCurrentUserId(currentUser.id);
      setIsOwnProfile(!userId || currentUser.id === userId);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile');
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (user && !userId) {
        const fallbackProfile: UserProfile = {
          id: String(user.userId),
          username: user.username || 'user',
          email: user.email || 'user@learnmatrix.com',
          firstName: '',
          lastName: '',
          title: '',
          bio: '',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username || 'user'}`,
          coverPhoto: '',
          location: '',
          company: '',
          website: '',
          phone: '',
          github: '',
          linkedin: '',
          twitter: '',
          skills: [],
          joinedDate: new Date().toISOString(),
          isPublic: true,
          stats: {
            problemsSolved: 0,
            totalSubmissions: 0,
            acceptanceRate: 0,
            contestRating: 0,
          },
        };
        setProfile(fallbackProfile);
        // setEditedProfile(fallbackProfile); // Removed as editing is removed
      } else {
        setError('Please log in to view your profile');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId]); // Re-fetch when userId changes

  // One short, subtle entrance once data is in (the old 1s slide-in made every visit feel slow)
  useEffect(() => {
    if (loading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = [headerRef.current, profileCardRef.current, sidebarRef.current].filter(Boolean);
    if (targets.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.from(targets, { opacity: 0, y: 8, duration: 0.3, stagger: 0.04, ease: 'power2.out' });
    });
    return () => ctx.revert();
  }, [loading]); // Re-run when loading finishes



  const handleCreatePost = async (postData: { title: string; content: string; tags: string; images: File[] }) => {
    if (!profile) return;
    try {
      let imageUrl: string | undefined = undefined;
      if (postData.images && postData.images.length > 0) {
        const imageUrls = await profileService.uploadPostImages(profile.id, postData.images);
        imageUrl = imageUrls.join('|||');
      }

      await profileService.createPost(profile.id, {
        title: postData.title,
        content: postData.content,
        tags: postData.tags.split(',').map(t => t.trim()).filter(t => t),
        imageUrl: imageUrl,
      });

      // Tell PostsList to refresh
      setPostsRefreshSignal(s => s + 1);
      setIsCreatingPost(false);
    } catch (err) {
      console.error('Error creating post:', err);
      alert('Failed to create post.');
    }
  };

  // Post/comment handlers moved into PostsList component



  // Comment list animation moved into PostsList component

  if (loading) {
    return (
      <div className="profile-page-container">
        <div className="profile-loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="profile-page-container">
        <div className="profile-error">
          <div className="error-icon">!</div>
          <h2>Unable to Load Profile</h2>
          <p>{error || 'Something went wrong. Please try again.'}</p>
          <button onClick={fetchProfile} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || profile.username;

  return (
    <div className="profile-page-container">

      <main className="profile-main-content">
        {/* Cover & Avatar Section */}
        <div ref={headerRef} className="profile-header-section">
          <div
            className="cover-photo"
            style={profile.coverPhoto ? { backgroundImage: `url(${profile.coverPhoto})` } : undefined}
          >
            {!profile.coverPhoto && <div className="cover-gradient"></div>}
          </div>

          <div className="profile-header-content">
            <div className="avatar-container">
              {profile.avatar ? (
                <img src={profile.avatar} alt={fullName} className="avatar-image" />
              ) : (
                <div className="avatar-placeholder">
                  <span>{fullName.charAt(0).toUpperCase()}</span>
                </div>
              )}
            </div>

            <div className="profile-identity">
              <h1 className="profile-name">
                {fullName}
                <span style={{ fontSize: '1rem', color: '#6b7280', fontWeight: 'normal', marginLeft: '12px' }}>
                  @{profile.username}
                </span>
              </h1>
              <p className="profile-title">{profile.title || 'LearnMatrix Member'}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    background: '#09090b',
                    border: '1px solid #09090b',
                    color: '#ffffff',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  <i className="fas fa-trophy" aria-hidden="true"></i>
                  Score: {profile.stats?.score ?? 0} pts · Rank #{profile.stats?.rank ?? 1}
                </span>
                {profile.location && (
                  <p className="profile-location" style={{ margin: 0 }}>
                    <LocationIcon /> {profile.location}
                  </p>
                )}
              </div>
            </div>

            {/* Add Friend Button - Only show if viewing another user's profile */}
            {!isOwnProfile && userId && (
              <div className="profile-actions">
                <AddFriendButton userId={Number(userId)} username={profile.username} onStatusChange={fetchProfile} />
              </div>
            )}
          </div>
        </div>

        {/* Profile Details Card */}
        <div ref={profileCardRef} className="profile-card">
          <div className="card-row" style={{ alignItems: 'flex-start' }}>
            {/* Left Column: Bio & Contact */}
            <div className="profile-details-column" style={{ flex: 1, minWidth: '300px' }}>
              {/* Bio Section */}
              <div className="profile-bio-section" style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Bio</h3>
                <p style={{ color: '#374151', lineHeight: '1.5', fontSize: '1rem', whiteSpace: 'pre-wrap', margin: 0 }}>{profile.bio || 'No bio yet.'}</p>
              </div>

              {/* Contact Section */}
              <div className="contact-section">
                {profile.email && (
                  <div className="contact-item">
                    <EmailIcon />
                    <span>{profile.email}</span>
                  </div>
                )}
                {profile.phone && (
                  <div className="contact-item">
                    <PhoneIcon />
                    <span>{profile.phone}</span>
                  </div>
                )}
                {profile.website && (
                  <div className="contact-item">
                    <WebsiteIcon />
                    <a href={profile.website} target="_blank" rel="noopener noreferrer">
                      {profile.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Social Links */}
            <div className="social-section" style={{ marginLeft: 'auto', alignSelf: 'flex-start' }}>
              {profile.github && (
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="social-btn github">
                  <GithubIcon />
                </a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="social-btn linkedin">
                  <LinkedinIcon />
                </a>
              )}
              {profile.twitter && (
                <a href={profile.twitter} target="_blank" rel="noopener noreferrer" className="social-btn twitter">
                  <TwitterIcon />
                </a>
              )}
              {profile.facebook && (
                <a href={profile.facebook} target="_blank" rel="noopener noreferrer" className="social-btn facebook">
                  <FacebookIcon />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Profile Content - Two Column Layout */}
        <div className="profile-content-wrapper">
          {/* Main Content - Left Side */}
          <div className="profile-main-column">
            {/* Bio Section */}


            {isOwnProfile && (
              <PostComposer profile={profile} onOpen={() => setIsCreatingPost(true)} />
            )}

            <div className="posts-section">
              <PostsList profile={profile} refreshSignal={postsRefreshSignal} currentUserId={currentUserId} />
            </div>
          </div>

          {/* Sidebar - Right Side */}
          <ProfileSidebar ref={sidebarRef} profile={profile} isOwnProfile={isOwnProfile} />
        </div>
      </main>

      {/* Edit modal removed */}
      {/* New Post Modal */}
      {isCreatingPost && (
        <PostModal isOpen={isCreatingPost} onClose={() => setIsCreatingPost(false)} onSubmit={handleCreatePost} />
      )}

      <Footer />
    </div>
  );
};

// Icons


const LocationIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const EmailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const WebsiteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="2" y1="12" x2="22" y2="12"></line>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
  </svg>
);

const GithubIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const TwitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036c-2.148 0-2.797 1.603-2.797 2.898v1.074h5.37l-.785 3.668h-4.585v7.98H9.1z"></path>
  </svg>
);

export default Profile;
