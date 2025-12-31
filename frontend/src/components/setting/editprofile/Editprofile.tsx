import React, { useState, useRef, useEffect } from 'react';
import './Editprofile.css';
import ProfileCard from '../../profile/ProfileCard';
import { profileService, UserProfile } from '../../../services/profileService';

type Props = {
  onSave?: (data: any) => void;
};

const Editprofile: React.FC<Props> = ({ onSave }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [expertise, setExpertise] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [company, setCompany] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(null);
  const [alert, setAlert] = useState<{message: string; severity: 'success' | 'error'} | null>(null);

  

  const handleSave = () => {
    const payload: any = {
      firstName: (name || '').split(' ')[0] || '',
      lastName: (name || '').split(' ').slice(1).join(' ') || '',
      title: expertise,
      bio,
      location,
      company,
      website,
      phone,
      github,
      linkedin,
      skills: skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [],
    };

    // call API if we have current user id, and also propagate via onSave
    (async () => {
      try {
        if (currentProfile?.id) {
          const updated = await profileService.updateUserProfile(currentProfile.id, payload);
          setCurrentProfile(updated as UserProfile);
        }
        onSave?.(payload);
        setAlert({ message: 'Profile saved', severity: 'success' });
        window.setTimeout(() => setAlert(null), 4000);
      } catch (err) {
        console.error('Failed to save profile', err);
        setAlert({ message: 'Failed to save profile', severity: 'error' });
        window.setTimeout(() => setAlert(null), 6000);
      }
    })();
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const p = await profileService.getCurrentUser();
        if (!mounted) return;
        setCurrentProfile(p);
        setName([p.firstName, p.lastName].filter(Boolean).join(' ') || p.username || '');
        setEmail(p.email || '');
        setLocation(p.location || '');
        setExpertise(p.title || '');
        setBio(p.bio || '');
        setSkills(Array.isArray(p.skills) ? p.skills.join(', ') : String(p.skills || ''));
        setCompany(p.company || '');
        setGithub(p.github || '');
        setLinkedin(p.linkedin || '');
        setPhone(p.phone || '');
        setWebsite(p.website || '');
      } catch (err) {
        console.error('Could not load current user', err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="settings-edit-container">
      {alert && (
        <div className={`app-alert outlined ${alert.severity}`} role="status">
          {alert.message}
        </div>
      )}
      <div className="settings-grid">
        <div className="settings-left">
          <ProfileCard />
        </div>

        <div className="settings-form">
          <h2>General Information</h2>

          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />

          <label>Email Address</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} />

          <label>Location</label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} />

          <label>Expertise</label>
          <input value={expertise} onChange={(e) => setExpertise(e.target.value)} />

          <label>Bio</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} />

          <label>Skills (comma separated)</label>
          <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="e.g. React, Java, SQL" />

          

          
        </div>

        <div className="settings-side">
          <div className="side-card">
            <h3>Contact & Work</h3>

            <label>Company</label>
            <input value={company} onChange={(e) => setCompany(e.target.value)} />

            <label>GitHub</label>
            <input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="https://github.com/username" />

            <label>LinkedIn</label>
            <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/username" />

            <label>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1234567890" />

            <label>Website</label>
            <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" />
            
            <div className="action-buttons">
              <button
                className="btn-cancel"
                onClick={() => {
                  setName('');
                  setEmail('');
                  setCompany('');
                  setGithub('');
                  setLinkedin('');
                  setPhone('');
                  setWebsite('');
                }}
              >
                Reset
              </button>
              <button className="btn-save" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Editprofile;
