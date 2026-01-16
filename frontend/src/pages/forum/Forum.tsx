import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
 // Kept if needed by other logic, but usually we remove. PostModal uses its own Modal? PostModal uses reusable Modal. 
import PostComposer from '../../components/post/PostComposer';
import PostModal from '../../components/post/PostModal';
import Navbar from '../../components/navbar/navbar';
import PostCard from '../../components/post/PostCard';
import { profileService, ProfilePost, PostComment, UserProfile } from '../../services/profileService';
import Footer from '../home/footer/footer';
import './Forum.css';

interface ForumData {
  posts: ProfilePost[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  size: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

const Forum: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [forumData, setForumData] = useState<ForumData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [likingPosts, setLikingPosts] = useState<Set<string>>(new Set());
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<{ [postId: string]: PostComment[] }>({});
  const [newComment, setNewComment] = useState<{ [postId: string]: string }>({});
  const [newReply, setNewReply] = useState<{ [key: string]: string }>({});
  const [replyTargets, setReplyTargets] = useState<Record<string, { parentId: number; topId: number; username: string }>>({});
  const [liking, setLiking] = useState<Record<string, boolean>>({});

  // Create Post Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [targetPostId, setTargetPostId] = useState(searchParams.get('postId') || '');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'mostLiked'>(
    (searchParams.get('sortBy') as any) || 'newest'
  );
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 0);
  const pageSize = 10;

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const user = await profileService.getCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        console.error('Failed to fetch current user:', err);
      }
    };
    fetchCurrentUser();
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profileService.getForumPosts({
        page: currentPage,
        size: pageSize,
        search: searchQuery || undefined,
        postId: targetPostId || undefined,
        sortBy,
      });
      setForumData(data);
    } catch (err) {
      console.error('Failed to fetch forum posts:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, targetPostId, sortBy]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (currentPage > 0) params.set('page', String(currentPage));
    if (searchQuery) params.set('search', searchQuery);
    if (targetPostId) params.set('postId', targetPostId);
    if (sortBy !== 'newest') params.set('sortBy', sortBy);
    setSearchParams(params);
  }, [currentPage, searchQuery, targetPostId, sortBy, setSearchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTargetPostId(''); // Clear post ID filtering when searching
    setCurrentPage(0);
    fetchPosts();
  };

  const handleSortChange = (newSort: 'newest' | 'oldest' | 'mostLiked') => {
    setSortBy(newSort);
    setCurrentPage(0);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLike = async (post: ProfilePost) => {
    if (!currentUser || likingPosts.has(post.id)) return;

    setLikingPosts(prev => new Set(prev).add(post.id));
    try {
      const result = await profileService.likePost(post.userId, post.id);
      setForumData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          posts: prev.posts.map(p =>
            p.id === post.id ? { ...p, likes: result.likes, liked: result.liked } : p
          ),
        };
      });
    } catch (err) {
      console.error('Failed to like post:', err);
    } finally {
      setLikingPosts(prev => {
        const next = new Set(prev);
        next.delete(post.id);
        return next;
      });
    }
  };

  const handleDelete = async (post: ProfilePost) => {
    if (!currentUser || currentUser.id !== post.userId) return;

    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await profileService.deletePost(post.userId, post.id);
      fetchPosts();
    } catch (err) {
      console.error('Failed to delete post:', err);
    }
  };

  const handleCommentClick = async (postId: string, postUserId: string) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
      return;
    }

    setActiveCommentPostId(postId);

    // Load comments if not already loaded
    if (!comments[postId]) {
      try {
        const postComments = await profileService.getComments(postUserId, postId);
        setComments(prev => ({ ...prev, [postId]: postComments }));
        // Update post comment count
        const total = postComments.length + postComments.reduce((acc: number, c: any) => acc + (c.replies && Array.isArray(c.replies) ? c.replies.length : 0), 0);
        setForumData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            posts: prev.posts.map(p => p.id === postId ? { ...p, comments: total } : p),
          };
        });
      } catch (err) {
        console.error('Failed to load comments:', err);
      }
    }
  };

  const handleSubmitComment = async (postId: string, postUserId: string) => {
    const content = newComment[postId]?.trim();
    if (!content || !currentUser) return;

    try {
      const comment = await profileService.createComment(postUserId, postId, content);
      setComments(prev => ({
        ...prev,
        [postId]: [comment, ...(prev[postId] || [])],
      }));
      setNewComment(prev => ({ ...prev, [postId]: '' }));

      // Update comment count
      setForumData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          posts: prev.posts.map(p =>
            p.id === postId ? { ...p, comments: p.comments + 1 } : p
          ),
        };
      });
    } catch (err) {
      console.error('Failed to submit comment:', err);
    }
  };

  const handleSubmitReply = async (postId: string, postUserId: string, parentId: number, topId: number, inputKey: string) => {
    if (!newReply[inputKey]?.trim() || !currentUser) return;
    try {
      const target = replyTargets[inputKey];
      const mention = target ? `@${target.username} ` : '';
      const contentToSend = `${mention}${newReply[inputKey]}`;
      const reply = await profileService.createReply(postUserId, postId, parentId, contentToSend);
      setComments(prev => ({
        ...prev,
        [postId]: prev[postId].map(c => c.id === topId ? { ...c, replies: [...(c.replies || []), reply] } : c),
      }));
      setForumData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          posts: prev.posts.map(p => p.id === postId ? { ...p, comments: p.comments + 1 } : p),
        };
      });
      setNewReply(prev => ({ ...prev, [inputKey]: '' }));
      const next = { ...replyTargets };
      delete next[inputKey];
      setReplyTargets(next);
    } catch (err) {
      console.error('Failed to submit reply:', err);
    }
  };

  const handleLikeComment = async (e: React.MouseEvent<HTMLButtonElement>, postId: string, postUserId: string, commentId: number, key?: string) => {
    if (!currentUser) return;
    const likeKey = key ?? `${postId}-${commentId}`;
    if (liking[likeKey]) return;

    // Animate
    const btn = e.currentTarget as HTMLElement;
    if (btn) {
      try { gsap.to(btn, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' }); } catch { }
    }

    setLiking(prev => ({ ...prev, [likeKey]: true }));
    try {
      const res = await profileService.likeComment(postUserId, postId, commentId);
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
        }),
      }));
    } catch (err) {
      console.error('Failed to like comment:', err);
    } finally {
      setLiking(prev => ({ ...prev, [likeKey]: false }));
    }
  };

  const handleDeleteComment = async (postId: string, postUserId: string, commentId: number) => {
    try {
      const result = await profileService.deleteComment(postUserId, postId, commentId);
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
      setForumData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          posts: prev.posts.map(p => p.id === postId ? { ...p, comments: result.comments } : p),
        };
      });
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const renderComment = (comment: any, postId: string, postUserId: string) => {
    const key = `${postId}-${comment.id}`;
    const likeKey = `${postId}-${comment.id}`;

    return (
      <div key={comment.id} className="forum-comment">
        <img
          src={comment.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`}
          alt={comment.username}
          className="forum-comment-avatar"
          onClick={() => navigate(`/profile?userId=${comment.userId}`)}
          style={{ cursor: 'pointer' }}
        />
        <div className="forum-comment-body">
          <div className="forum-comment-content">
            <span
              className="forum-comment-username"
              onClick={() => navigate(`/profile?userId=${comment.userId}`)}
              style={{ cursor: 'pointer' }}
            >
              {comment.username}
            </span>
            <p className="forum-comment-text">{comment.content}</p>
          </div>

          <div className="forum-comment-actions">
            <span className="forum-comment-date">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>

            <button
              className={`forum-action-btn ${(comment.likes || 0) > 0 ? 'liked' : ''} ${liking[likeKey] ? 'disabled' : ''}`}
              onClick={(e) => handleLikeComment(e, postId, postUserId, comment.id, likeKey)}
              disabled={!!liking[likeKey]}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={(comment.likes || 0) > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span>{comment.likes || 0}</span>
            </button>

            <button
              className="forum-action-btn"
              onClick={() => setReplyTargets(prev => ({ ...prev, [key]: { parentId: comment.id, topId: comment.id, username: comment.username } }))}
            >
              Reply
            </button>

            {currentUser && String(comment.userId) === currentUser.id && (
              <button
                className="forum-action-btn delete"
                onClick={() => handleDeleteComment(postId, postUserId, comment.id)}
              >
                Delete
              </button>
            )}
          </div>

          {replyTargets[key] && (
            <div className="forum-reply-input">
              <input
                type="text"
                placeholder={`Reply to @${comment.username}...`}
                value={newReply[key] || ''}
                onChange={(e) => setNewReply(prev => ({ ...prev, [key]: e.target.value }))}
                onKeyPress={(e) => { if (e.key === 'Enter') handleSubmitReply(postId, postUserId, comment.id, comment.id, key); }}
              />
              <button onClick={() => handleSubmitReply(postId, postUserId, comment.id, comment.id, key)} disabled={!newReply[key]?.trim()}>Reply</button>
              <button className="cancel" onClick={() => { setReplyTargets(prev => { const next = { ...prev }; delete next[key]; return next; }); }}>Cancel</button>
            </div>
          )}

          {/* Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="forum-replies">
              {comment.replies.map((reply: any) => renderReply(reply, postId, postUserId, comment.id))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderReply = (reply: any, postId: string, postUserId: string, topCommentId: number) => {
    const key = `${postId}-${reply.userId}-${reply.id}`;
    const likeKey = key;

    return (
      <div key={reply.id} className="forum-reply">
        <img
          src={reply.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.username}`}
          alt={reply.username}
          className="forum-comment-avatar small"
          onClick={() => navigate(`/profile?userId=${reply.userId}`)}
          style={{ cursor: 'pointer' }}
        />
        <div className="forum-comment-body">
          <div className="forum-comment-content">
            <span
              className="forum-comment-username"
              onClick={() => navigate(`/profile?userId=${reply.userId}`)}
              style={{ cursor: 'pointer' }}
            >
              {reply.username}
            </span>
            <p className="forum-comment-text">{reply.content}</p>
          </div>

          <div className="forum-comment-actions">
            <span className="forum-comment-date">
              {new Date(reply.createdAt).toLocaleDateString()}
            </span>

            <button
              className={`forum-action-btn ${(reply.likes || 0) > 0 ? 'liked' : ''} ${liking[likeKey] ? 'disabled' : ''}`}
              onClick={(e) => handleLikeComment(e, postId, postUserId, reply.id, likeKey)}
              disabled={!!liking[likeKey]}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={(reply.likes || 0) > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span>{reply.likes || 0}</span>
            </button>

            <button
              className="forum-action-btn"
              onClick={() => setReplyTargets(prev => ({ ...prev, [key]: { parentId: reply.id, topId: topCommentId, username: reply.username } }))}
            >
              Reply
            </button>

            {currentUser && String(reply.userId) === currentUser.id && (
              <button
                className="forum-action-btn delete"
                onClick={() => handleDeleteComment(postId, postUserId, reply.id)}
              >
                Delete
              </button>
            )}
          </div>

          {replyTargets[key] && (
            <div className="forum-reply-input">
              <input
                type="text"
                placeholder={`Reply to @${reply.username}...`}
                value={newReply[key] || ''}
                onChange={(e) => setNewReply(prev => ({ ...prev, [key]: e.target.value }))}
                onKeyPress={(e) => { if (e.key === 'Enter') handleSubmitReply(postId, postUserId, reply.id, topCommentId, key); }}
              />
              <button onClick={() => handleSubmitReply(postId, postUserId, reply.id, topCommentId, key)} disabled={!newReply[key]?.trim()}>Reply</button>
              <button className="cancel" onClick={() => { setReplyTargets(prev => { const next = { ...prev }; delete next[key]; return next; }); }}>Cancel</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderPagination = () => {
    if (!forumData || forumData.totalPages <= 1) return null;

    const pages: number[] = [];
    const totalPages = forumData.totalPages;
    const current = forumData.currentPage;

    // Always show first page
    pages.push(0);

    // Show pages around current
    for (let i = Math.max(1, current - 2); i <= Math.min(totalPages - 2, current + 2); i++) {
      if (!pages.includes(i)) pages.push(i);
    }

    // Always show last page
    if (totalPages > 1 && !pages.includes(totalPages - 1)) {
      pages.push(totalPages - 1);
    }

    // Sort and add ellipsis
    pages.sort((a, b) => a - b);

    return (
      <div className="forum-pagination">
        <button
          className="pagination-btn"
          disabled={!forumData.hasPrevious}
          onClick={() => handlePageChange(current - 1)}
        >
          ← Previous
        </button>

        <div className="pagination-pages">
          {pages.map((page, idx) => {
            const showEllipsisBefore = idx > 0 && page - pages[idx - 1] > 1;
            return (
              <React.Fragment key={page}>
                {showEllipsisBefore && <span className="pagination-ellipsis">...</span>}
                <button
                  className={`pagination-page ${current === page ? 'active' : ''}`}
                  onClick={() => handlePageChange(page)}
                >
                  {page + 1}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <button
          className="pagination-btn"
          disabled={!forumData.hasNext}
          onClick={() => handlePageChange(current + 1)}
        >
          Next →
        </button>
      </div>
    );
  };
  /* Create Post Handler using Profile components */
  const handleCreatePost = async (postData: { title: string; content: string; tags: string; images: File[] }) => {
    if (!currentUser) return;

    try {
      let imageUrl: string | undefined = undefined;
      // Handle image upload if supported by service/backend
      if (postData.images && postData.images.length > 0) {
        // Assuming uploadPostImages exists (it does in profileService)
        const imageUrls = await profileService.uploadPostImages(currentUser.id, postData.images);
        imageUrl = imageUrls.join('|||'); // Simple join for storage
      }

      const created = await profileService.createPost(currentUser.id, {
        title: postData.title,
        content: postData.content,
        tags: postData.tags.split(',').map(t => t.trim()).filter(t => t),
        imageUrl: imageUrl
      });

      // Optimistically add to list
      setForumData(prev => {
        if (!prev) return null;
        return {
          ...prev,
          posts: [created, ...prev.posts],
          totalElements: prev.totalElements + 1
        };
      });

      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create post:', err);
    }
  };

  return (
    <div className="forum-container">
      <Navbar />
      <div className="forum-content-wrapper">
        <div className="forum-grid-layout">
          {/* Left Sidebar - Filters */}
          <aside className="forum-sidebar">
            <div className="forum-sidebar-card">
              <h3>Filters</h3>

              <form className="forum-filter-group" onSubmit={handleSearch}>
                <label>Search Posts</label>
                <div className="forum-search-box">
                  <input
                    type="text"
                    placeholder="Search by name or username..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" className="search-icon-btn">
                    <i className="fas fa-search"></i>
                  </button>
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    className="filter-clear-btn"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(0);
                    }}
                  >
                    Clear Search
                  </button>
                )}
                {targetPostId && (
                  <button
                    type="button"
                    className="filter-clear-btn"
                    style={{ marginTop: '8px' }}
                    onClick={() => {
                      setTargetPostId('');
                      setCurrentPage(0);
                    }}
                  >
                    Show All Posts
                  </button>
                )}
              </form>

              <div className="forum-filter-group">
                <label>Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value as any)}
                  className="forum-select"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="mostLiked">Most Liked</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Right Main Content - Posts */}
          <main className="forum-main">
            <div className="forum-header">
              <h1>Community Forum</h1>
              <p>Explore posts from all users in the community</p>
            </div>

            {/* Post Composer (Input) */}
         

            {forumData && (
              <div className="forum-stats">
                Showing {forumData.posts.length} of {forumData.totalElements} posts
                {searchQuery && ` • Filtered by: ${searchQuery}`}
              </div>
            )}

               {currentUser && (
              <div style={{ marginBottom: '24px' }}>
                <PostComposer
                  profile={currentUser}
                  onOpen={() => setShowCreateModal(true)}
                />
              </div>
            )}

            {loading ? (
              <div className="forum-loading">Loading posts...</div>
            ) : forumData && forumData.posts.length > 0 ? (
              <div className="forum-posts">
                {forumData.posts.map((post) => (
                  <div key={post.id} className="forum-post-wrapper">
                    <PostCard
                      post={post}
                      currentUserId={currentUser?.id || undefined}
                      onLike={() => handleLike(post)}
                      onComment={() => handleCommentClick(post.id, post.userId)}
                      onDelete={() => handleDelete(post)}
                      isLiking={likingPosts.has(post.id)}
                    />

                    {activeCommentPostId === post.id && (
                      <div className="forum-comments-section">
                        <div className="forum-comments-list">
                          {comments[post.id]?.length > 0 ? (
                            comments[post.id].map((comment) => renderComment(comment, post.id, post.userId))
                          ) : (
                            <p className="forum-no-comments">No comments yet. Be the first to comment!</p>
                          )}
                        </div>

                        <div className="forum-comment-input">
                          <div className="forum-comment-input-avatar">
                            {currentUser?.avatar ? (
                              <img src={currentUser.avatar} alt={currentUser.username} />
                            ) : (
                              <span>{(currentUser?.firstName || currentUser?.username || 'U').charAt(0).toUpperCase()}</span>
                            )}
                          </div>
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            value={newComment[post.id] || ''}
                            onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') handleSubmitComment(post.id, post.userId);
                            }}
                          />
                          <button
                            onClick={() => handleSubmitComment(post.id, post.userId)}
                            disabled={!newComment[post.id]?.trim()}
                          >
                            Post
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="forum-empty">
                <p>No posts found</p>
                {searchQuery && <p>Try clearing the search filter</p>}
              </div>
            )}

            {renderPagination()}
          </main>
        </div>
      </div>
      <Footer />

      {/* Reuse PostModal from Profile */}
      <PostModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreatePost}
      />
    </div>
  );
};

export default Forum;
