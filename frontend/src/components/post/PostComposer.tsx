import React from 'react';
import { UserProfile } from '../../services/profileService';
import './PostComposer.css';

type Props = {
  profile: UserProfile;
  onOpen: () => void;
};


export default function PostComposer({ profile, onOpen }: Props) {
  const avatar = profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.username || 'user'}`;

  return (
    <div className="post-composer">
      <div className="composer-left">
        <img className="composer-avatar" src={avatar} alt={profile?.username || 'User'} />
      </div>

      <div className="composer-center" onClick={onOpen} role="button" tabIndex={0} onKeyPress={(e) => { if (e.key === 'Enter') onOpen(); }}>
        <input className="composer-input" placeholder="What's on your mind?" readOnly />
      </div>
      {/* actions removed — composer opens modal when clicked */}
    </div>
  );
}
