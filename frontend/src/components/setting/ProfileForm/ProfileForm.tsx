import React, { useState, useEffect } from 'react';
import {profileService, UserProfile } from '../../../services/profileService';
import './ProfileForm.css';

interface ProfileFormProps {
  onAlert?: (variant: 'success' | 'danger') => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ onAlert }) => {
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    dateOfBirth: '',
    phone: '',
    bio: '',
    linkedin: '',
    facebook: '',
    github: ''
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await profileService.getCurrentUser();
        setFormData({
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',
          email: profile.email || '',
          username: profile.username || '',
          dateOfBirth: (profile as any).dateOfBirth || '',
          phone: profile.phone || '',
          bio: profile.bio || '',
          linkedin: (profile as any).linkedin || (profile as any).linkedinUrl || '',
          facebook: (profile as any).facebook || '',
          github: (profile as any).github || (profile as any).githubUrl || ''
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const profile = await profileService.getCurrentUser();
      await profileService.updateUserProfile(profile.id, {
        ...formData
      } as any);
      onAlert?.('success');
    } catch (error) {
      console.error('Failed to update profile:', error);
      onAlert?.('danger');
    }
  };

  const handleCancel = () => {
    window.location.reload();
  };

  // showAlerts controls rendering of the example Bootstrap alerts after submit

  if (loading) {
    return <div className="profile-form-loading">Loading...</div>;
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="firstName">First Name *</label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="lastName">Last Name *</label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="username">Username *</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="dateOfBirth">Date of Birth *</label>
          <input
            type="date"
            id="dateOfBirth"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-group full-width">
        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows={2}
          placeholder="Tell us about yourself..."
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="linkedin">LinkedIn</label>
          <input
            type="url"
            id="linkedin"
            name="linkedin"
            value={formData.linkedin}
            onChange={handleChange}
            placeholder="https://www.linkedin.com/in/your-profile"
          />
        </div>

        <div className="form-group">
          <label htmlFor="github">GitHub</label>
          <input
            type="url"
            id="github"
            name="github"
            value={formData.github}
            onChange={handleChange}
            placeholder="https://github.com/your-username"
          />
        </div>
      </div>

      <div className="form-group full-width">
        <label htmlFor="facebook">Facebook</label>
        <input
          type="url"
          id="facebook"
          name="facebook"
          value={formData.facebook}
          onChange={handleChange}
          placeholder="https://www.facebook.com/your.profile"
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={handleCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-submit">
          Submit
        </button>
      </div>
    </form>
  );
};

export default ProfileForm;
