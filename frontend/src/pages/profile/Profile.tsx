import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profileService, UserProfile, ProfilePost, PostComment } from '../../services/profileService';
import Navbar from '../../components/navbar/navbar';
import SuccessButton from '../../components/button/SuccessButton';
import PostModal from '../../components/post/PostModal';


import PostsList from '../../components/profile/PostsList';
import PostComposer from '../../components/post/PostComposer';
import ProfileSidebar from '../../components/profile/ProfileSidebar';
import '../../components/profile/Profile.css';

gsap.registerPlugin(ScrollTrigger);

type TabType = 'about' | 'posts';

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postsRefreshSignal, setPostsRefreshSignal] = useState(0);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  // Post/comment states moved into PostsList component

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const profileCardRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await profileService.getCurrentUser();
      // Ensure stats is always present
      const safeProfile = {
        ...data,
        stats: data.stats || {
          problemsSolved: 0,
          totalSubmissions: 0,
          acceptanceRate: 0,
          contestRating: 0
        }
      };
      setProfile(safeProfile);
      setEditedProfile(safeProfile);
    } catch (err) {
      console.error('Error fetching profile:', err);
      // Use fallback data from localStorage when backend is unavailable
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      if (user) {
        const fallbackProfile: UserProfile = {
          id: String(user.userId),
          username: user.username || 'user',
          email: user.email || 'user@learnmatrix.com',
          firstName: '',
          lastName: '',
          title: '',
          bio: '',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username || 'user'}`,
          coverPhoto: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1200',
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
            contestRating: 0
          }
        };
        setProfile(fallbackProfile);
        setEditedProfile(fallbackProfile);
      } else {
        setError('Please log in to view your profile');
      }
    } finally {
      setLoading(false);
    }
  };

  

  // header/scroll animations
  useEffect(() => {
    // Header animation can be added here if needed
  }, []);

  const handleOpenEditModal = () => {
    setEditedProfile({ ...profile });
    setAvatarPreview(null);
    setCoverPreview(null);
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    if (!profile) return;
    try {
      setSaving(true);
      
      // Upload avatar if changed
      if (avatarFile) {
        try {
          const avatarUrl = await profileService.uploadAvatar(profile.id, avatarFile);
          setEditedProfile(prev => ({ ...prev, avatar: avatarUrl }));
        } catch (err) {
          console.error('Error uploading avatar:', err);
        }
      }
      
      // Upload cover if changed
      if (coverFile) {
        try {
          const coverUrl = await profileService.uploadCoverPhoto(profile.id, coverFile);
          setEditedProfile(prev => ({ ...prev, coverPhoto: coverUrl }));
        } catch (err) {
          console.error('Error uploading cover:', err);
        }
      }
      
      // Update profile data
      const updated = await profileService.updateUserProfile(profile.id, editedProfile);
      
      // Merge uploaded images into profile
      if (avatarPreview) updated.avatar = avatarPreview;
      if (coverPreview) updated.coverPhoto = coverPreview;
      
      setProfile(updated);
      setIsEditing(false);
      setAvatarPreview(null);
      setCoverPreview(null);
      setAvatarFile(null);
      setCoverFile(null);
    } catch (err) {
      console.error('Error updating profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    setCoverFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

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
        <Navbar />
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="profile-page-container">
        <Navbar />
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
      <Navbar />
      
      <main className="profile-main-content">
        {/* Cover & Avatar Section */}
        <div ref={headerRef} className="profile-header-section">
          <div 
            className="cover-photo"
            style={{ backgroundImage: profile.coverPhoto ? `url(${profile.coverPhoto})` : 'none' }}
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
              <h1 className="profile-name">{fullName}</h1>
              <p className="profile-title">{profile.title || 'LearnMatrix Member'}</p>
              {profile.location && (
                <p className="profile-location">
                  <LocationIcon /> {profile.location}
                </p>
              )}
            </div>

            <SuccessButton onClick={handleOpenEditModal}>
              <EditIcon />
            </SuccessButton>
          </div>
        </div>

        {/* Profile Details Card */}
        <div ref={profileCardRef} className="profile-card">
          <div className="card-row">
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

            {/* Social Links */}
            <div className="social-section">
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
            </div>
          </div>
        </div>

        {/* Profile Content - Two Column Layout */}
        <div className="profile-content-wrapper">
          {/* Main Content - Left Side */}
          <div className="profile-main-column">
            {/* Bio Section */}
            <div className="info-card bio-card">
              <h3>About</h3>
              <p>{profile.bio || 'No bio yet.'}</p>
            </div>

            <PostComposer profile={profile} onOpen={() => setIsCreatingPost(true)} />

            <div className="posts-section">
              <PostsList profile={profile} refreshSignal={postsRefreshSignal} />
            </div>
          </div>

          {/* Sidebar - Right Side */}
          <ProfileSidebar ref={sidebarRef} profile={profile} />
        </div>
      </main>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="modal-backdrop" onClick={() => setIsEditing(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Profile</h2>
              <button className="close-btn" onClick={() => setIsEditing(false)}>
                <CloseIcon />
              </button>
            </div>

            <div className="modal-content">
              {/* Cover Photo Upload */}
              <div className="upload-section cover-upload">
                <label>Cover Photo</label>
                <div 
                  className="cover-preview"
                  style={{ backgroundImage: coverPreview ? `url(${coverPreview})` : (profile.coverPhoto ? `url(${profile.coverPhoto})` : 'none') }}
                  onClick={() => coverInputRef.current?.click()}
                >
                  {!coverPreview && !profile.coverPhoto && <div className="cover-placeholder-modal"></div>}
                  <div className="upload-overlay">
                    <CameraIcon />
                    <span>Change Cover</span>
                  </div>
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverSelect}
                  hidden
                />
              </div>

              {/* Avatar Upload */}
              <div className="upload-section avatar-upload">
                <label>Profile Photo</label>
                <div className="avatar-preview" onClick={() => avatarInputRef.current?.click()}>
                  {avatarPreview || profile.avatar ? (
                    <img src={avatarPreview || profile.avatar} alt="Avatar" />
                  ) : (
                    <span>{fullName.charAt(0).toUpperCase()}</span>
                  )}
                  <div className="upload-overlay round">
                    <CameraIcon />
                  </div>
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  hidden
                />
              </div>

              {/* Form Fields */}
              <div className="form-grid">
                <div className="form-field">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={editedProfile.firstName || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, firstName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={editedProfile.lastName || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Title</label>
                <input
                  type="text"
                  value={editedProfile.title || ''}
                  onChange={(e) => setEditedProfile({ ...editedProfile, title: e.target.value })}
                  placeholder="e.g. Software Developer"
                />
              </div>

              <div className="form-field">
                <label>Bio</label>
                <textarea
                  value={editedProfile.bio || ''}
                  onChange={(e) => setEditedProfile({ ...editedProfile, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Location</label>
                  <input
                    type="text"
                    value={editedProfile.location || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, location: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Company</label>
                  <input
                    type="text"
                    value={editedProfile.company || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, company: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={editedProfile.phone || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Website</label>
                  <input
                    type="url"
                    value={editedProfile.website || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, website: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid three-col">
                <div className="form-field">
                  <label>GitHub URL</label>
                  <input
                    type="text"
                    value={editedProfile.github || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, github: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>LinkedIn URL</label>
                  <input
                    type="text"
                    value={editedProfile.linkedin || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, linkedin: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Twitter URL</label>
                  <input
                    type="text"
                    value={editedProfile.twitter || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, twitter: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Skills (comma separated)</label>
                <input
                  type="text"
                  value={editedProfile.skills?.join(', ') || ''}
                  onChange={(e) => setEditedProfile({ 
                    ...editedProfile, 
                    skills: e.target.value.split(',').map(s => s.trim()).filter(s => s) 
                  })}
                  placeholder="JavaScript, React, Python..."
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
              <SuccessButton onClick={handleSaveProfile}>Save Changes</SuccessButton>
            </div>
          </div>
        </div>
      )}
      {/* New Post Modal */}
      {isCreatingPost && (
        <PostModal isOpen={isCreatingPost} onClose={() => setIsCreatingPost(false)} onSubmit={handleCreatePost} />
      )}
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

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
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
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

const LinkedinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

const TwitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);


const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const CameraIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
    <circle cx="12" cy="13" r="4"></circle>
  </svg>
);

export default Profile;
