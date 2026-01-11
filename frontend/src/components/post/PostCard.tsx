import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
// inline like button used below
import './PostCard.css';

interface PostCardProps {
  post: {
    id: string;
    userId: string;
    username?: string;
    profilePictureUrl?: string;
    title: string;
    content: string;
    tags: string[];
    imageUrl?: string;
    createdAt: string;
    likes: number;
    comments: number;
    liked?: boolean;
  };
  currentUserId?: string;
  onLike: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onComment: () => void;
  onDelete: () => void;
  isLiking?: boolean;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUserId, onLike, onComment, onDelete, isLiking }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Smooth scroll animation using IntersectionObserver (avoids ScrollTrigger side-effects)
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    // Set initial hidden state
    gsap.set(el, { autoAlpha: 0, y: 20 });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Animate in when entering viewport. Don't animate out to keep neighbors visible.
            gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' });
          }
        });
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Debug logging
  if (post.imageUrl) {
    console.log('Post imageUrl:', post.imageUrl);
    console.log('Post imageUrl length:', post.imageUrl.length);
  }

  const hasImages = post.imageUrl && post.imageUrl.trim() !== '';
  // Split by ||| delimiter (not comma, since comma is part of data URL format)
  const images = hasImages ? post.imageUrl!.split('|||').filter(url => url.trim() !== '' && url.trim() !== 'null' && url.trim() !== 'undefined') : [];
  const imageCount = images.length;
  
  // Use profilePictureUrl if available, otherwise use dicebear avatar
  const avatarUrl = post.profilePictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.username || post.userId}`;
  
  // Ensure username is displayed properly
  const displayUsername = post.username && post.username.trim() !== '' ? post.username : `User ${post.userId}`;

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isLiking) return;
    onLike(e);
  };

  const handleProfileClick = () => {
    navigate(`/profile?userId=${post.userId}`);
  };

  return (
    <div ref={cardRef} className={`post-card ${hasImages ? 'has-images' : ''}`}>
      <div className="post-card-header">
        <div className="post-card-author">
          <div className="post-card-avatar clickable" onClick={handleProfileClick} title={`View ${displayUsername}'s profile`}>
            <img 
              src={avatarUrl} 
              alt={displayUsername}
            />
          </div>
          <div className="post-card-author-info">
            <span className="post-card-username">{displayUsername}</span>
            <span className="post-card-date">{formatDate(post.createdAt)}</span>
          </div>
        </div>
        {currentUserId === post.userId && (
          <button className="post-card-delete" onClick={onDelete}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        )}
      </div>

      <div className="post-card-title">
        <h4>{post.title}</h4>
      </div>

      <div className="post-card-content">
        <p>{post.content}</p>
      </div>

      {hasImages && (
        <div ref={imagesRef} className={`post-card-images grid-${Math.min(imageCount, 4)}`}>
          {images.slice(0, 4).map((image, idx) => (
            <div key={idx} className="post-card-image">
              <img 
                src={image.trim()} 
                alt={`Post image ${idx + 1}`}
                onError={(e) => {
                  console.error(`Failed to load image ${idx + 1}:`, image.substring(0, 100));
                  e.currentTarget.style.display = 'none';
                }}
              />
              {idx === 3 && imageCount > 4 && (
                <div className="post-card-image-overlay">
                  +{imageCount - 4}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {post.tags.length > 0 && (
        <div className="post-card-tags">
          {post.tags.map((tag, idx) => (
            <span key={idx} className="post-card-tag">
              #{tag.trim()}
            </span>
          ))}
        </div>
      )}

      <div className="post-card-actions">
        <button 
          className={`post-action-btn ${post.liked ? 'liked' : ''} ${isLiking ? 'disabled' : ''}`} 
          onClick={handleLikeClick}
          disabled={!!isLiking}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={post.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
          <span>{post.likes || 0}</span>
        </button>
        <button 
          className="post-action-btn"
          onClick={onComment}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
          <span>{post.comments || 0}</span>
        </button>
      </div>
    </div>
  );
};

export default PostCard;
