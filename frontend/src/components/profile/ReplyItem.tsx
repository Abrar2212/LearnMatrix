import React from 'react';
import gsap from 'gsap';
import { useNavigate } from 'react-router-dom';
import { UserProfile, PostComment } from '../../services/profileService';
import CommentInput from './CommentInput';

type Props = {
  reply: PostComment;
  postId: string;
  topCommentId: number;
  profile: UserProfile;
  currentUserId?: string | null;
  onLikeComment: (e: React.MouseEvent<HTMLButtonElement>, postId: string, commentId: number, key?: string) => void;
  onDeleteComment: (postId: string, commentId: number) => void;
  handleSubmitReply: (postId: string, parentId: number, topId: number, content: string) => void;
  liking: Record<string, boolean>;
};

export default function ReplyItem(props: Props) {
  const { reply, postId, topCommentId, profile, currentUserId, onLikeComment, onDeleteComment, handleSubmitReply, liking } = props;
  const navigate = useNavigate();
  const [showReplyInput, setShowReplyInput] = React.useState(false);

  const key = `${postId}-${reply.userId}-${reply.id}`;

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (liking[key]) return;
    const btn = e.currentTarget as HTMLElement;
    if (btn) {
      try { gsap.to(btn, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' }); } catch { }
    }
    onLikeComment(e, postId, reply.id, key);
  };

  const handleProfileClick = () => {
    navigate(`/profile?userId=${reply.userId}`);
  };

  return (
    <div className="reply-item">
      <div className="comment-header">
        <img
          src={reply.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.username}`}
          alt={reply.username}
          className="comment-avatar clickable"
          onClick={handleProfileClick}
        />
        <div className="comment-info">
          <span className="comment-username clickable" onClick={handleProfileClick}>{reply.username}</span>
          <span className="comment-date">{new Date(reply.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <p className="comment-content">
        {reply.content.startsWith('@') ? (
          <>
            <span className="mention">{reply.content.split(' ')[0]}</span>{' '}
            {reply.content.split(' ').slice(1).join(' ')}
          </>
        ) : reply.content}
      </p>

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
          onClick={() => setShowReplyInput(!showReplyInput)}
        >
          {showReplyInput ? 'Cancel' : 'Reply'}
        </button>

        {currentUserId && String(reply.userId) === currentUserId && (
          <button className="comment-action-btn delete" onClick={() => onDeleteComment(postId, reply.id)}>Delete</button>
        )}
      </div>

      {showReplyInput && (
        <div className="nested-reply-input">
          <CommentInput
            placeholder={`Reply to ${reply.username}...`}
            avatar={profile.avatar}
            username={profile.username}
            onSubmit={(content) => {
              handleSubmitReply(postId, reply.id, topCommentId, `@${reply.username} ${content}`);
              setShowReplyInput(false);
            }}
            onCancel={() => setShowReplyInput(false)}
            autoFocus
          />
        </div>
      )}
    </div>
  );
}
