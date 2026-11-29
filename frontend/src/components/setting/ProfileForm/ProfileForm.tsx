import React, { useState, useEffect } from 'react';
import { profileService } from '../../../services/profileService';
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
    title: '',
    company: '',
    location: '',
    website: '',
    skills: '',
    gender: 'MALE',
    phone: '',
    bio: '',
    linkedin: '',
    github: '',
    twitter: '',
    facebook: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await profileService.getCurrentUser();
        setFormData({
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',
          username: profile.username || '',
          title: profile.title || '',
          company: profile.company || '',
          location: profile.location || '',
          website: profile.website || '',
          skills: profile.skills?.join(', ') || '',
          gender: profile.gender || 'MALE',
          phone: profile.phone || '',
          bio: profile.bio || '',
          linkedin: (profile as any).linkedin || (profile as any).linkedinUrl || '',
          github: (profile as any).github || (profile as any).githubUrl || '',
          twitter: (profile as any).twitter || (profile as any).twitterUrl || '',
          facebook: (profile as any).facebook || '',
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
        setUsernameStatus({
          checking: false,
          available: result.available,
          message: result.message,
        });
      } catch {
        setUsernameStatus({
          checking: false,
          available: null,
          message: 'Error checking username',
        });
      }
    };
    const timeoutId = setTimeout(checkUsername, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.username, originalUsername]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
      const skillsArray = formData.skills
        ? formData.skills
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s)
        : [];

      await profileService.updateUserProfile(profile.id, {
        ...formData,
        skills: skillsArray,
      } as any);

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

  if (loading) {
    return <div className="profile-form-loading">Loading profile details...</div>;
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="pf-heading">
        <h3>Edit Profile Information</h3>
        <p>Changes appear immediately on your public profile and leaderboard card.</p>
      </div>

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
            <span
              className={`username-status ${
                usernameStatus.checking
                  ? 'checking'
                  : usernameStatus.available
                    ? 'available'
                    : 'unavailable'
              }`}
            >
              {usernameStatus.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="title">Headline / Role</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Full-Stack Engineer · Competitive Coder"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="company">Company / University</label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="e.g., LearnMatrix Labs"
          />
        </div>

        <div className="form-group">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g., Dhaka, Bangladesh"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="gender">Gender</label>
          <select id="gender" name="gender" value={formData.gender} onChange={handleChange}>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="skills">Skills (comma-separated)</label>
          <input
            type="text"
            id="skills"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            placeholder="e.g., C++, TypeScript, Spring Boot, Graph Theory"
          />
        </div>

        <div className="form-group">
          <label htmlFor="website">Website / Portfolio</label>
          <input
            type="url"
            id="website"
            name="website"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://yourportfolio.dev"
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
          rows={3}
          placeholder="Tell the community what you build, study, or compete in..."
        />
      </div>

      <div className="form-row">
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
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="twitter">X / Twitter</label>
          <input
            type="url"
            id="twitter"
            name="twitter"
            value={formData.twitter}
            onChange={handleChange}
            placeholder="https://x.com/your-handle"
          />
        </div>

        <div className="form-group">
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
      </div>

      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={handleCancel}>
          Reset
        </button>
        <button type="submit" className="btn-submit">
          Save Profile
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
