import React from 'react';
import gsap from 'gsap';
import { useNavigate } from 'react-router-dom';
import { UserProfile, PostComment } from '../../services/profileService';
import CommentInput from './CommentInput';
import ReplyItem from './ReplyItem';

type Props = {
  comment: PostComment;
  postId: string;
  profile: UserProfile; // actually currentUser
  currentUserId?: string | null;
  onLikeComment: (e: React.MouseEvent<HTMLButtonElement>, postId: string, commentId: number, key?: string) => void;
  onDeleteComment: (postId: string, commentId: number) => void;
  handleSubmitReply: (postId: string, parentId: number, topId: number, content: string) => void;
  liking: Record<string, boolean>;
};

// inline like button will be rendered below

export default function CommentItem(props: Props) {
  const { comment, postId, profile, currentUserId, onLikeComment, onDeleteComment, handleSubmitReply, liking } = props;
  const navigate = useNavigate();
  const [showReplyInput, setShowReplyInput] = React.useState(false);

  const key = `${postId}-${comment.id}`;
  const likeKey = `${postId}-${comment.id}`;

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (liking[likeKey]) return;
    const btn = e.currentTarget as HTMLElement;
    if (btn) {
      try { gsap.to(btn, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' }); } catch { }
    }
    onLikeComment(e, postId, comment.id, likeKey);
  };

  const handleProfileClick = () => {
    navigate(`/profile?userId=${comment.userId}`);
  };

  return (
    <div key={comment.id} className="comment-item">
      <div className="comment-header">
        <img
          src={comment.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`}
          alt={comment.username}
          className="comment-avatar clickable"
          onClick={handleProfileClick}
        />
        <div className="comment-info">
          <span className="comment-username clickable" onClick={handleProfileClick}>{comment.username}</span>
          <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <p className="comment-content">{comment.content}</p>

      <div className="comment-actions">
        <button
          className={`post-action-btn ${(comment.likes || 0) > 0 ? 'liked' : ''} ${liking[likeKey] ? 'disabled' : ''}`}
          onClick={handleLikeClick}
          disabled={!!liking[likeKey]}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill={(comment.likes || 0) > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>{comment.likes || 0}</span>
        </button>

        <button className="comment-action-btn" onClick={() => setShowReplyInput(!showReplyInput)}>
          {showReplyInput ? 'Cancel' : 'Reply'}
        </button>

        {currentUserId && String(comment.userId) === currentUserId && (
          <button className="comment-action-btn delete" onClick={() => onDeleteComment(postId, comment.id)}>Delete</button>
        )}
      </div>

      {showReplyInput && (
        <div className="nested-reply-input">
          <CommentInput
            placeholder={`Reply to ${comment.username}...`}
            avatar={profile.avatar}
            username={profile.username}
            onSubmit={(content) => {
              handleSubmitReply(postId, comment.id, comment.id, content);
              setShowReplyInput(false);
            }}
            onCancel={() => setShowReplyInput(false)}
            autoFocus
          />
        </div>
      )}

      {/* Render Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map(reply => (
            <ReplyItem
              key={reply.id}
              reply={reply}
              postId={postId}
              topCommentId={comment.id}
              profile={profile}
              currentUserId={currentUserId}
              onLikeComment={onLikeComment}
              onDeleteComment={onDeleteComment}
              handleSubmitReply={handleSubmitReply}
              liking={liking}
            />
          ))}
        </div>
      )}
    </div>
  );
}
