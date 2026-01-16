import React, { useEffect, useState } from 'react';
import gsap from 'gsap';
import { profileService, ProfilePost, PostComment, UserProfile } from '../../services/profileService';
import PostCard from '../post/PostCard';
import CommentItem from './CommentItem';
import ReplyItem from './ReplyItem';
import './Profile.css';

type Props = {
  profile: UserProfile;
  refreshSignal?: number;
  currentUserId?: string | null;
};

const PostsList: React.FC<Props> = ({ profile, refreshSignal, currentUserId }) => {
  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<{ [postId: string]: PostComment[] }>({});
  const [newComment, setNewComment] = useState<{ [postId: string]: string }>({});
  const [newReply, setNewReply] = useState<{ [key: string]: string }>({});
  const [replyTargets, setReplyTargets] = useState<Record<string, { parentId: number; topId: number; username: string }>>({});
  // Emoji picker removed; comments/replies use simple like button as in PostCard
  const [liking, setLiking] = useState<Record<string, boolean>>({});

  const fetchPosts = async () => {
    if (!profile) return;
    try {
      const data = await profileService.getUserPosts(profile.id);
      setPosts(data);
    } catch (err) {
      console.error('Error fetching posts in PostsList:', err);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, refreshSignal]);

  const handleDeletePost = async (postId: string) => {
    try {
      await profileService.deletePost(profile.id, postId);
      setPosts(ps => ps.filter(p => p.id !== postId));
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  const handleLike = async (e: React.MouseEvent<HTMLButtonElement>, postId: string, commentId?: number, key?: string) => {
    if (!profile) return;
    const likeKey = key ?? (commentId != null ? `${postId}-${commentId}` : `post-${postId}`);
    if (liking[likeKey]) return;
    setLiking(prev => ({ ...prev, [likeKey]: true }));
    try {
      if (commentId != null) {
        const res = await profileService.likeComment(profile.id, postId, commentId);
        setComments(prev => ({
          ...prev,
          [postId]: prev[postId].map((c: any) => {
            if (c.id === commentId) {
              return { ...c, likes: res.likes, liked: !!res.liked };
            }
            if (c.replies && Array.isArray(c.replies)) {
              return { ...c, replies: c.replies.map((r: any) => r.id === commentId ? { ...r, likes: res.likes, liked: !!res.liked } : r) };
            }
            return c;
          })
        }));
      } else {
        const result = await profileService.likePost(profile.id, postId);
        setPosts(ps => ps.map(p => p.id === postId ? { ...p, likes: result.likes, liked: result.liked } : p));
      }
    } catch (err) {
      console.error('Error liking:', err);
    } finally {
      setLiking(prev => ({ ...prev, [likeKey]: false }));
    }
  };

  const handleCommentClick = async (postId: string) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
    } else {
      setActiveCommentPostId(postId);
      if (!comments[postId]) {
        try {
          const fetchedComments = await profileService.getComments(profile.id, postId);
          setComments(prev => ({ ...prev, [postId]: fetchedComments }));
          // Update post comment count to include replies so UI reflects total comments immediately
          const total = fetchedComments.length + fetchedComments.reduce((acc: number, c: any) => acc + (c.replies && Array.isArray(c.replies) ? c.replies.length : 0), 0);
          setPosts(ps => ps.map(p => p.id === postId ? { ...p, comments: total } : p));
        } catch (err) {
          console.error('Error fetching comments:', err);
        }
      }
    }
  };

  const handleSubmitComment = async (postId: string) => {
    if (!newComment[postId]?.trim()) return;
    try {
      const comment = await profileService.createComment(profile.id, postId, newComment[postId]);
      setComments(prev => ({ ...prev, [postId]: [comment, ...(prev[postId] || [])] }));
      setPosts(ps => ps.map(p => p.id === postId ? { ...p, comments: p.comments + 1 } : p));
      setNewComment(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.error('Error creating comment:', err);
    }
  };

  const handleSubmitReply = async (postId: string, parentId: number, topId: number, inputKey: string) => {
    if (!newReply[inputKey]?.trim()) return;
    try {
      const target = replyTargets[inputKey];
      const mention = target ? `@${target.username} ` : '';
      const contentToSend = `${mention}${newReply[inputKey]}`;
      const reply = await profileService.createReply(profile.id, postId, parentId, contentToSend);
      setComments(prev => ({ ...prev, [postId]: prev[postId].map(c => c.id === topId ? { ...c, replies: [...(c.replies || []), reply] } : c) }));
      setPosts(ps => ps.map(p => p.id === postId ? { ...p, comments: p.comments + 1 } : p));
      setNewReply(prev => ({ ...prev, [inputKey]: '' }));
      const next = { ...replyTargets };
      delete next[inputKey];
      setReplyTargets(next);
    } catch (err) {
      console.error('Error creating reply:', err);
    }
  };

  // (emoji functions removed)

  // unified `handleLike` handles both posts and comments/replies above

  const handleDeleteComment = async (postId: string, commentId: number) => {
    try {
      const result = await profileService.deleteComment(profile.id, postId, commentId);
      const current = comments[postId] || [];
      // If it's a top-level comment remove it
      if (current.some((c: any) => c.id === commentId)) {
        setComments(prev => ({ ...prev, [postId]: prev[postId].filter((c: any) => c.id !== commentId) }));
      } else {
        // Otherwise remove from replies of its top-level parent
        let found = false;
        const updated = current.map((c: any) => {
          if (c.replies && Array.isArray(c.replies) && c.replies.some((r: any) => r.id === commentId)) {
            found = true;
            return { ...c, replies: c.replies.filter((r: any) => r.id !== commentId) };
          }
          return c;
        });
        if (found) {
          setComments(prev => ({ ...prev, [postId]: updated }));
        }
      }
      setPosts(ps => ps.map(p => p.id === postId ? { ...p, comments: result.comments } : p));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  return (
    <div className="posts-list">
      {posts.length > 0 ? (
        posts.map(post => (
          <div key={post.id}>
            <PostCard
              post={post}
              currentUserId={currentUserId ?? undefined}
              onLike={(e) => handleLike(e, post.id)}
              isLiking={!!liking[`post-${post.id}`]}
              onComment={() => handleCommentClick(post.id)}
              onDelete={() => handleDeletePost(post.id)}
            />

            {activeCommentPostId === post.id && (
              <div className="comments-section">
                <div className="comments-list" data-post-id={post.id}>
                  {comments[post.id]?.map((comment: any) => (
                    <div key={comment.id}>
                      <CommentItem
                        comment={comment}
                        postId={post.id}
                        profile={profile}
                        currentUserId={currentUserId}
                        replyTargets={replyTargets}
                        setReplyTargets={setReplyTargets}
                        newReply={newReply}
                        setNewReply={setNewReply}
                        handleSubmitReply={handleSubmitReply}
                        onLikeComment={(e, pId, cId, k) => handleLike(e, pId, cId, k)}
                        onDeleteComment={handleDeleteComment}
                        liking={liking}
                      />

                      {comment.replies && comment.replies.length > 0 && (
                        <div className="replies-list">
                          {comment.replies.map((reply: any) => (
                            <ReplyItem
                              key={reply.id}
                              reply={reply}
                              postId={post.id}
                              topCommentId={comment.id}
                              profile={profile}
                              currentUserId={currentUserId}
                              replyTargets={replyTargets}
                              setReplyTargets={setReplyTargets}
                              newReply={newReply}
                              setNewReply={setNewReply}
                              handleSubmitReply={handleSubmitReply}
                              onLikeComment={(e, pId, cId, k) => handleLike(e, pId, cId, k)}
                              onDeleteComment={handleDeleteComment}
                              liking={liking}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="comment-input-wrapper bottom">
                  <div className="comment-avatar-small">{profile.avatar ? <img src={profile.avatar} alt={profile.username} /> : <span>{(profile.firstName || profile.username || 'U').charAt(0).toUpperCase()}</span>}</div>
                  <div className="comment-input-inner"><input type="text" placeholder="Write your comment..." value={newComment[post.id] || ''} onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))} onKeyPress={(e) => { if (e.key === 'Enter') handleSubmitComment(post.id); }} /></div>
                  <button className="submit-comment-btn" onClick={() => handleSubmitComment(post.id)} disabled={!newComment[post.id]?.trim()}>Post</button>
                </div>
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="empty-posts"><p>No posts yet. Share something!</p></div>
      )}
    </div>
  );
};

export default PostsList;
