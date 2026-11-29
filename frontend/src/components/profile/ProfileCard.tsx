import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileService, UserProfile } from '../../services/profileService';
import battleService from '../../services/battleService';
import './ProfileCard.css';

const ProfileCard: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [resolvedRank, setResolvedRank] = useState<number | null>(null);
  const [resolvedScore, setResolvedScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<{ avatar?: boolean; cover?: boolean }>({});
  const navigate = useNavigate();

  const avatarInputRef = React.useRef<HTMLInputElement | null>(null);
  const coverInputRef = React.useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchCardData = async () => {
      try {
        const [data, board] = await Promise.all([
          profileService.getCurrentUser(),
          battleService.getLeaderboard(100).catch(() => []),
        ]);
        if (!mounted) return;
        setProfile(data);
        const match = (board || []).find((e) => String(e.userId) === String(data.id));
        if (match) {
          setResolvedRank(match.rank);
          setResolvedScore(match.score);
        } else if (data.stats?.rank) {
          setResolvedRank(data.stats.rank);
          setResolvedScore(data.stats.score ?? 0);
        }
      } catch (err) {
        console.error('Failed loading profile', err);
        if (mounted) setError('Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchCardData();
    window.addEventListener('scoreUpdate', fetchCardData);
    return () => {
      mounted = false;
      window.removeEventListener('scoreUpdate', fetchCardData);
    };
  }, []);

  const handleAvatarFile = async (file?: File) => {
    if (!file || !profile) return;
    try {
      setUploading((s) => ({ ...s, avatar: true }));
      const url = await profileService.uploadAvatar(profile.id, file);
      setProfile((p) => (p ? { ...p, avatar: url } : p));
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
      setProfile((p) => (p ? { ...p, coverPhoto: url } : p));
    } catch (err) {
      console.error('Cover upload failed', err);
    } finally {
      setUploading((s) => ({ ...s, cover: false }));
    }
  };

  const onAvatarInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleAvatarFile(file);
    e.target.value = '';
  };

  const onCoverInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleCoverFile(file);
    e.target.value = '';
  };

  if (loading) return <div className="settings-profile-card spc-state">Loading preview...</div>;
  if (error || !profile)
    return <div className="settings-profile-card spc-state">Could not load profile</div>;

  const fullName =
    `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || profile.username || 'User';
  const title = profile.title || 'Competitive Programmer';
  const score = resolvedScore ?? profile.stats?.score ?? 0;
  const rank = resolvedRank ?? profile.stats?.rank;

  return (
    <div className="settings-profile-card">
      <div
        className={`spc-cover ${profile.coverPhoto ? '' : 'spc-cover--default'}`}
        style={
          profile.coverPhoto ? { backgroundImage: `url(${profile.coverPhoto})` } : undefined
        }
      >
        <button
          type="button"
          className="spc-cover-btn"
          onClick={() => coverInputRef.current?.click()}
          disabled={uploading.cover}
        >
          <i className="fas fa-camera" aria-hidden="true"></i>
          <span>{uploading.cover ? 'Uploading...' : 'Cover'}</span>
        </button>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={onCoverInputChange}
        />
      </div>

      <div className="spc-body">
        <div className="spc-avatar-wrap">
          {profile.avatar ? (
            <img src={profile.avatar} alt={fullName} className="spc-avatar-img" />
          ) : (
            <div className="spc-avatar-fallback">{fullName.charAt(0).toUpperCase()}</div>
          )}
          <button
            type="button"
            className="spc-avatar-btn"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploading.avatar}
            aria-label="Upload avatar"
            title="Change avatar"
          >
            <i
              className={uploading.avatar ? 'fas fa-spinner fa-spin' : 'fas fa-camera'}
              aria-hidden="true"
            ></i>
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={onAvatarInputChange}
          />
        </div>

        <h3 className="spc-name">{fullName}</h3>
        <div className="spc-handle">@{profile.username}</div>
        <div className="spc-title">{title}</div>

        <div className="spc-score-pill">
          <i className="fas fa-trophy" style={{ color: '#fbbf24' }} aria-hidden="true"></i>
          <span>
            <span style={{ color: score < 0 ? '#fda4af' : '#ffffff' }}>{score} pts</span>
            {rank ? ` · Rank #${rank}` : ''}
          </span>
        </div>

        {profile.bio && <p className="spc-bio">{profile.bio}</p>}

        <div className="spc-sections">
          <div className="spc-section">
            <div className="spc-section-title">Contact</div>
            {profile.email && (
              <div className="spc-row">
                <i className="far fa-envelope" aria-hidden="true"></i>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </div>
            )}
            {profile.location && (
              <div className="spc-row">
                <i className="fas fa-location-dot" aria-hidden="true"></i>
                <span>{profile.location}</span>
              </div>
            )}
            {profile.company && (
              <div className="spc-row">
                <i className="fas fa-building" aria-hidden="true"></i>
                <span>{profile.company}</span>
              </div>
            )}
          </div>

          <div className="spc-actions-stack">
            <button
              type="button"
              className="spc-btn spc-btn--primary"
              onClick={() => navigate(`/profile?userId=${profile.id}`)}
            >
              <span>View Public Profile</span>
              <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className="spc-btn spc-btn--outline"
              onClick={() => navigate('/forgot-password')}
            >
              <i className="fas fa-key" aria-hidden="true"></i>
              <span>Change Password</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
