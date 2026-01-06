import React, { useState, useEffect } from 'react';
import { profileService, UserProfile } from '../../../services/profileService';
import './ProfileSettings.css';

const ProfileSettings: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [uploading, setUploading] = useState(false);

  const avatarInputRef = React.useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await profileService.getCurrentUser();
        setProfile(data);
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          username: data.username || '',
          title: data.title || '',
          bio: data.bio || '',
          location: data.location || '',
          company: data.company || '',
          phone: data.phone || '',
          website: data.website || '',
          github: data.github || '',
          linkedin: data.linkedin || '',
          twitter: data.twitter || ''
        });
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    try {
      setUploading(true);
      const url = await profileService.uploadAvatar(profile.id, file);
      setProfile(prev => prev ? { ...prev, avatar: url } : prev);
    } catch (error) {
      console.error('Avatar upload failed:', error);
      alert('Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    try {
      await profileService.updateUserProfile(profile.id, formData);
      alert('Profile updated successfully!');
      const updatedProfile = await profileService.getCurrentUser();
      setProfile(updatedProfile);
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        email: profile.email || '',
        username: profile.username || '',
        title: profile.title || '',
        bio: profile.bio || '',
        location: profile.location || '',
        company: profile.company || '',
        phone: profile.phone || '',
        website: profile.website || '',
        github: profile.github || '',
        linkedin: profile.linkedin || '',
        twitter: profile.twitter || ''
      });
    }
  };

  if (loading) {
    return <div className="profile-settings-loading">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="profile-settings-loading">Failed to load profile</div>;
  }

  return (
    <div className="profile-settings">
      <h2 className="profile-settings-title">Profile Settings</h2>

      <div className="profile-header-card">
        <div className="profile-avatar-section">
          <img 
            src={profile.avatar || '/default-avatar.png'} 
            alt="Profile" 
            className="profile-avatar-large"
          />
          <div className="profile-avatar-actions">
            <button 
              className="btn-change-avatar" 
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Change Photo'}
            </button>
            <input 
              ref={avatarInputRef}
              type="file" 
              accept="image/*" 
              style={{ display: 'none' }} 
              onChange={handleAvatarChange}
            />
          </div>
        </div>
        <div className="profile-header-info">
          <h3>{`${profile.firstName || ''} ${profile.lastName || ''}`.trim() || profile.username}</h3>
          <p className="profile-email">@{profile.email}</p>
          {profile.location && <p className="profile-location">📍 {profile.location}</p>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        <div className="form-section">
          <h3 className="form-section-title">Basic Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName || ''}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName || ''}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title || ''}
                onChange={handleChange}
                placeholder="e.g. Software Engineer, Student"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio || ''}
                onChange={handleChange}
                rows={3}
                placeholder="Tell us about yourself..."
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">Contact & Location</h3>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location || ''}
                onChange={handleChange}
                placeholder="City, Country"
              />
            </div>

            <div className="form-group">
              <label htmlFor="company">Company</label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company || ''}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="website">Website</label>
              <input
                type="url"
                id="website"
                name="website"
                value={formData.website || ''}
                onChange={handleChange}
                placeholder="https://"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">Social Links</h3>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="github">GitHub</label>
              <input
                type="url"
                id="github"
                name="github"
                value={formData.github || ''}
                onChange={handleChange}
                placeholder="https://github.com/username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="linkedin">LinkedIn</label>
              <input
                type="url"
                id="linkedin"
                name="linkedin"
                value={formData.linkedin || ''}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="twitter">Twitter</label>
              <input
                type="url"
                id="twitter"
                name="twitter"
                value={formData.twitter || ''}
                onChange={handleChange}
                placeholder="https://twitter.com/username"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-submit">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileSettings;
