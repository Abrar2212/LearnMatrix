import React from 'react';
import gsap from 'gsap';
import { UserProfile, PostComment } from '../../services/profileService';

type Props = {
  reply: PostComment;
  postId: string;
  topCommentId: number;
  profile: UserProfile;
  currentUserId?: string | null;
  replyTargets: Record<string, any>;
  setReplyTargets: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  newReply: Record<string, string>;
  setNewReply: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleSubmitReply: (postId: string, parentId: number, topId: number, inputKey: string) => void;
  onLikeComment: (e: React.MouseEvent<HTMLButtonElement>, postId: string, commentId: number, key?: string) => void;
  onDeleteComment: (postId: string, commentId: number) => void;
  liking: Record<string, boolean>;
};



export default function ReplyItem(props: Props) {
  const { reply, postId, topCommentId, profile, currentUserId, replyTargets, setReplyTargets, newReply, setNewReply, handleSubmitReply, onLikeComment, onDeleteComment, liking } = props;

  const key = `${postId}-${reply.userId}-${reply.id}`;

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (liking[key]) return;
    const btn = e.currentTarget as HTMLElement;
    if (btn) {
      try { gsap.to(btn, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' }); } catch {}
    }
    onLikeComment(e, postId, reply.id, key);
  };

  return (
    <div className="reply-item">
      <div className="comment-header">
        <img
          src={reply.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.username}`}
          alt={reply.username}
          className="comment-avatar"
        />
        <div className="comment-info">
          <span className="comment-username">{reply.username}</span>
          <span className="comment-date">{new Date(reply.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      <p className="comment-content">{reply.content}</p>
      <div className="comment-actions">
        <button
          className={`post-action-btn ${(reply.likes || 0) > 0 ? 'liked' : ''} ${liking[key] ? 'disabled' : ''}`}
          onClick={handleLikeClick}
          disabled={!!liking[key]}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill={(reply.likes || 0) > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>{reply.likes || 0}</span>
        </button>

        <button
          className="comment-action-btn"
          onClick={() => setReplyTargets(prev => ({ ...prev, [key]: { parentId: reply.id, topId: topCommentId, username: reply.username } }))}
        >
          Reply
        </button>

        {currentUserId && String(reply.userId) === currentUserId && (
          <button className="comment-action-btn delete" onClick={() => onDeleteComment(postId, reply.id)}>Delete</button>
        )}
      </div>

      {replyTargets[key] && (
        <div className="reply-input-wrapper new-reply">
          <div className="comment-avatar-small">
            {profile.avatar ? <img src={profile.avatar} alt={profile.username} /> : <span>{(profile.firstName || profile.username || 'U').charAt(0).toUpperCase()}</span>}
          </div>
          <div className="comment-input-inner">
            <input
              type="text"
              placeholder={`Write your comment...`}
              value={newReply[key] || ''}
              onChange={(e) => setNewReply(prev => ({ ...prev, [key]: e.target.value }))}
              onKeyPress={(e) => { if (e.key === 'Enter') handleSubmitReply(postId, reply.id, topCommentId, key); }}
            />
          </div>
          <button className="submit-reply-btn" onClick={() => handleSubmitReply(postId, reply.id, topCommentId, key)} disabled={!newReply[key]?.trim()}>Reply</button>
          <button className="cancel-reply-btn" onClick={() => { setReplyTargets(prev => { const next = { ...prev }; delete next[key]; return next; }); }}>Cancel</button>
        </div>
      )}
    </div>
  );
}
