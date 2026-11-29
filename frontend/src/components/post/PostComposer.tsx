import { UserProfile } from '../../services/profileService';
import './PostComposer.css';

type Props = {
  profile: UserProfile;
  onOpen: () => void;
};

export default function PostComposer({ profile, onOpen }: Props) {
  const avatar =
    profile?.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.username || 'user'}`;

  return (
    <div className="post-composer">
      <div className="composer-left">
        <img className="composer-avatar" src={avatar} alt={profile?.username || 'User'} />
      </div>

      <div
        className="composer-center"
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
      >
        <input
          className="composer-input"
          placeholder="Share an algorithm insight, project update, or question..."
          readOnly
        />
      </div>

      <button type="button" className="composer-cta" onClick={onOpen}>
        <i className="fas fa-plus" aria-hidden="true"></i>
        <span>Post</span>
      </button>
    </div>
  );
}
