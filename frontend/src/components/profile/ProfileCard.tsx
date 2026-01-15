import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileService, UserProfile } from '../../services/profileService';
import './ProfileCard.css';

const ProfileCard: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<{ avatar?: boolean; cover?: boolean }>({});

  const avatarInputRef = React.useRef<HTMLInputElement | null>(null);
  const coverInputRef = React.useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await profileService.getCurrentUser();
        if (mounted) setProfile(data);
      } catch (err) {
        console.error('Failed loading profile', err);
        if (mounted) setError('Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleAvatarFile = async (file?: File) => {
    if (!file || !profile) return;
    try {
      setUploading((s) => ({ ...s, avatar: true }));
      const url = await profileService.uploadAvatar(profile.id, file);
      setProfile((p) => p ? { ...p, avatar: url } : p);
    } catch (err) {
      console.error('Avatar upload failed', err);
    } finally {
      setUploading((s) => ({ ...s, avatar: false }));
    }
  };

  const handleCoverFile = async (file?: File) => {
    if (!file || !profile) return;
    try {
      setUploading((s) => ({ ...s, cover: true }));
      const url = await profileService.uploadCoverPhoto(profile.id, file);
      setProfile((p) => p ? { ...p, coverPhoto: url } : p);
    } catch (err) {
      console.error('Cover upload failed', err);
    } finally {
      setUploading((s) => ({ ...s, cover: false }));
    }
  };

  const onAvatarInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleAvatarFile(file);
  };

  const onCoverInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleCoverFile(file);
  };

  if (loading) return <div className="profile-card">Loading...</div>;
  if (error || !profile) return <div className="profile-card">Could not load profile</div>;

  const name = profile.firstName || profile.username || 'User';
  const title = profile.title || '—';

  return (
    <div className="profile-card">
      <div className="profile-cover" style={{ backgroundImage: `url(${profile.coverPhoto})` }}>
        <div className="cover-overlay">
          <button className="overlay-btn" onClick={() => coverInputRef.current?.click()}>{uploading.cover ? 'Uploading...' : 'Upload cover'}</button>
        </div>
        <input ref={coverInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onCoverInputChange} />
      </div>
      <div className="profile-body">
        <div className="profile-avatar">
          <img src={profile.avatar} alt={name} />
          <div className="avatar-overlay">
            <button className="overlay-circle" onClick={() => avatarInputRef.current?.click()} aria-label="Upload avatar">{uploading.avatar ? '...' : 'Upload'}</button>
          </div>
          <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onAvatarInputChange} />
        </div>
        <div className="profile-header-flex">
          <h3 className="profile-name">{name}</h3>
          {/* <button
            className="message-btn"
            onClick={() => {
              navigate(`/chat?recipient=${profile.username}`);
            }}
          >
            Message
          </button> */}
        </div>
        <div className="profile-title">{title}</div>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}

        {/* <div className="profile-social">
          {profile.twitter && <a href={profile.twitter} target="_blank" rel="noreferrer">Twitter</a>}
          {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>}
          {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
        </div> */}

        <div className="profile-sections">
          <div className="profile-section">
            <div className="section-title">Account</div>
            <button className="section-action" onClick={() => { window.location.href = '/settings#change-password'; }}>Change password</button>
          </div>

          <div className="profile-section">
            <div className="section-title">Contact</div>
            {profile.email && <div className="section-row">Email: <a href={`mailto:${profile.email}`}>{profile.email}</a></div>}
            {profile.location && <div className="section-row">Location: {profile.location}</div>}
            {profile.website && <div className="section-row">Website: <a href={profile.website} target="_blank" rel="noreferrer">{profile.website}</a></div>}
            <div className="social-icons">
              {/* LinkedIn */}
              {profile.linkedin ? (
                <a className="social-icon" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <i className="fa-brands fa-linkedin" aria-hidden="true"></i>
                </a>
              ) : (
                <span className="social-icon disabled" aria-hidden="true">
                  <i className="fa-brands fa-linkedin" />
                </span>
              )}

              {/* Facebook */}
              {(profile as any).facebook ? (
                <a className="social-icon" href={(profile as any).facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <i className="fa-brands fa-facebook" aria-hidden="true"></i>
                </a>
              ) : (
                <span className="social-icon disabled" aria-hidden="true">
                  <i className="fa-brands fa-facebook" />
                </span>
              )}

              {/* GitHub (replaces Instagram) */}
              {profile.github ? (
                <a className="social-icon" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <i className="fa-brands fa-github" aria-hidden="true"></i>
                </a>
              ) : (
                <span className="social-icon disabled" aria-hidden="true">
                  <i className="fa-brands fa-github" />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
