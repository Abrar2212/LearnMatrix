import React, { useState, useEffect } from 'react';
import { profileService, UserProfile } from '../../../services/profileService';
import Toast from '../../common/Toast';
import './ProfileForm.css';

interface ProfileFormProps {
  onAlert?: (variant: 'success' | 'danger') => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ onAlert }) => {
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({ checking: false, available: null, message: '' });
  const [originalUsername, setOriginalUsername] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    skills: '',
    gender: 'MALE',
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
          username: profile.username || '',
          skills: profile.skills?.join(', ') || '',
          gender: profile.gender || 'MALE',
          phone: profile.phone || '',
          bio: profile.bio || '',
          linkedin: (profile as any).linkedin || (profile as any).linkedinUrl || '',
          facebook: (profile as any).facebook || '',
          github: (profile as any).github || (profile as any).githubUrl || ''
        });
        setOriginalUsername(profile.username || '');
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Check username availability with debouncing
  useEffect(() => {
    const checkUsername = async () => {
      const username = formData.username.trim();
      if (!username || username === originalUsername) {
        setUsernameStatus({ checking: false, available: null, message: '' });
        return;
      }
      setUsernameStatus({ checking: true, available: null, message: 'Checking...' });
      try {
        const result = await profileService.checkUsernameAvailability(username);
        setUsernameStatus({ checking: false, available: result.available, message: result.message });
      } catch (error) {
        setUsernameStatus({ checking: false, available: null, message: 'Error checking username' });
      }
    };
    const timeoutId = setTimeout(checkUsername, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.username, originalUsername]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameStatus.available === false) {
      onAlert?.('danger');
      return;
    }
    try {
      const profile = await profileService.getCurrentUser();
      const usernameChanged = formData.username !== originalUsername;
      const skillsArray = formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(s => s) : [];

      console.log('=== PROFILE UPDATE DEBUG ===');
      console.log('Gender value:', formData.gender);
      console.log('Full formData:', formData);
      console.log('============================');

      await profileService.updateUserProfile(profile.id, { ...formData, skills: skillsArray } as any);
      if (usernameChanged) {
        setShowToast(true);
        setTimeout(() => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('token');
          window.location.href = '/login';
        }, 2500);
      } else {
        onAlert?.('success');
      }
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
          <label htmlFor="username">Username *</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            className={usernameStatus.available === false ? 'error' : ''}
          />
          {usernameStatus.message && (
            <span className={`username-status ${usernameStatus.checking ? 'checking' :
              usernameStatus.available ? 'available' : 'unavailable'
              }`}>
              {usernameStatus.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="skills">Skills</label>
          <input
            type="text"
            id="skills"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            placeholder="e.g., JavaScript, React, Python (comma-separated)"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="gender">Gender</label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
          >
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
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
      {showToast && (
        <Toast
          message="Username updated successfully! Redirecting to login..."
          type="success"
          duration={2500}
          onClose={() => setShowToast(false)}
        />
      )}
    </form>
  );
};

export default ProfileForm;
