import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profileService, UserProfile } from '../../services/profileService';
import battleService, { Battle } from '../../services/battleService';
import friendService, { Friend } from '../../services/friendService';
import PostModal from '../../components/post/PostModal';
import AddFriendButton from '../../components/friends/AddFriendButton';
import PostsList from '../../components/profile/PostsList';
import PostComposer from '../../components/post/PostComposer';
import ProfileSidebar, { ProfileTabKey } from '../../components/profile/ProfileSidebar';
import Submissions from '../../components/submission/Submissions';
import BattleResultsModal from '../../components/battle/BattleResultsModal';
import Toast from '../../components/common/Toast';
import Footer from '../home/footer/footer';
import '../../components/profile/Profile.css';

gsap.registerPlugin(ScrollTrigger);

const FuturisticCoverVector: React.FC<{ username: string }> = ({ username }) => (
  <svg
    className="cover-vector-art"
    viewBox="0 0 1200 220"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <pattern id="profGrid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path
          d="M 40 0 L 0 0 0 40"
          fill="none"
          stroke="rgba(255,255,255,0.065)"
          strokeWidth="1"
        />
      </pattern>
      <linearGradient id="profTrace" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="rgba(255,255,255,0)" />
        <stop offset="50%" stopColor="rgba(255,255,255,0.45)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
      </linearGradient>
    </defs>

    <rect width="1200" height="220" fill="#09090b" />
    <rect width="1200" height="220" fill="url(#profGrid)" />

    {/* Geometric futuristic telemetry traces */}
    <path
      d="M 60 175 L 220 175 L 265 130 L 490 130 L 535 85 L 820 85 L 865 135 L 1140 135"
      fill="none"
      stroke="url(#profTrace)"
      strokeWidth="1.5"
    />
    <path
      d="M 140 52 L 360 52 L 400 92 L 690 92 L 735 48 L 1060 48"
      fill="none"
      stroke="rgba(255,255,255,0.14)"
      strokeWidth="1"
      strokeDasharray="6 6"
    />

    {/* Accent nodes */}
    <circle cx="265" cy="130" r="3.5" fill="#ffffff" opacity="0.7" />
    <circle cx="535" cy="85" r="4" fill="#10b981" opacity="0.85" />
    <circle cx="820" cy="85" r="3.5" fill="#fbbf24" opacity="0.8" />
    <circle cx="980" cy="110" r="64" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
    <circle
      cx="980"
      cy="110"
      r="42"
      fill="none"
      stroke="rgba(255,255,255,0.14)"
      strokeWidth="1"
      strokeDasharray="4 5"
    />
    <circle cx="980" cy="110" r="4" fill="#ffffff" opacity="0.8" />

    <text
      x="1165"
      y="34"
      textAnchor="end"
      fill="rgba(255,255,255,0.22)"
      fontFamily="JetBrains Mono, monospace"
      fontSize="11"
      letterSpacing="2"
    >
      {`LEARNMATRIX // @${username.toUpperCase()}`}
    </text>
  </svg>
);

const Profile: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const userId = searchParams.get('userId');
  const initialTab = (searchParams.get('tab') as ProfileTabKey) || 'posts';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTabKey>(
    ['posts', 'overview', 'submissions', 'battles', 'connections'].includes(initialTab)
      ? initialTab
      : 'posts'
  );

  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postsRefreshSignal, setPostsRefreshSignal] = useState(0);
  const [postsCount, setPostsCount] = useState<number | null>(null);
  const [isOwnProfile, setIsOwnProfile] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Media upload states
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(
    null
  );

  // Battles & Connections tab states
  const [battles, setBattles] = useState<Battle[]>([]);
  const [loadingBattles, setLoadingBattles] = useState(false);
  const [selectedBattle, setSelectedBattle] = useState<Battle | null>(null);

  const [friends, setFriends] = useState<Friend[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<Friend[]>([]);
  const [sentRequests, setSentRequests] = useState<Friend[]>([]);
  const [connFilter, setConnFilter] = useState<'friends' | 'received' | 'sent'>('friends');
  const [loadingConnections, setLoadingConnections] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const [data, currentUser, board] = await Promise.all([
        userId ? profileService.getUserProfile(userId) : profileService.getCurrentUser(),
        profileService.getCurrentUser().catch(() => null),
        battleService.getLeaderboard(100).catch(() => []),
      ]);

      const lbMatch = (board || []).find((e) => String(e.userId) === String(data.id));
      const baseStats = data.stats || {
        problemsSolved: 0,
        totalSubmissions: 0,
        acceptanceRate: 0,
        contestRating: 0,
        score: 0,
        totalXp: 0,
        rank: undefined,
        totalBattles: 0,
        battleWins: 0,
        battleLosses: 0,
        battleDraws: 0,
      };

      const safeProfile: UserProfile = {
        ...data,
        stats: {
          ...baseStats,
          rank: lbMatch ? lbMatch.rank : baseStats.rank,
          score: lbMatch ? lbMatch.score : (baseStats.score ?? 0),
        },
      };

      setProfile(safeProfile);

      if (currentUser) {
        setCurrentUserId(currentUser.id);
        setIsOwnProfile(!userId || String(currentUser.id) === String(userId));
      } else {
        setIsOwnProfile(!userId);
      }

      // Preload post count so the Posts tab pill displays immediately
      profileService
        .getUserPosts(safeProfile.id)
        .then((p) => setPostsCount(p.length))
        .catch(() => {});
    } catch (err) {
      console.error('Error fetching profile:', err);
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (user && !userId) {
        setProfile({
          id: String(user.userId),
          username: user.username || 'user',
          email: user.email || 'user@learnmatrix.com',
          firstName: '',
          lastName: '',
          title: '',
          bio: '',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username || 'user'}`,
          coverPhoto: '',
          location: '',
          company: '',
          website: '',
          phone: '',
          github: '',
          linkedin: '',
          twitter: '',
          skills: [],
          joinedDate: new Date().toISOString(),
          isPublic: true,
          stats: {
            problemsSolved: 0,
            totalSubmissions: 0,
            acceptanceRate: 0,
            contestRating: 0,
            score: 0,
            totalXp: 0,
            rank: undefined,
            totalBattles: 0,
            battleWins: 0,
            battleLosses: 0,
            battleDraws: 0,
          },
        });
      } else {
        setError('Unable to load profile. Please make sure you are signed in.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    window.addEventListener('scoreUpdate', fetchProfile);
    return () => window.removeEventListener('scoreUpdate', fetchProfile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    if (loading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = [headerRef.current, tabsRef.current, sidebarRef.current].filter(Boolean);
    if (targets.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.from(targets, { opacity: 0, y: 8, duration: 0.28, stagger: 0.04, ease: 'power2.out' });
    });
    return () => ctx.revert();
  }, [loading]);

  // Load battles when Battles tab opens
  useEffect(() => {
    if (activeTab !== 'battles' || !profile) return;
    let active = true;
    (async () => {
      try {
        setLoadingBattles(true);
        const myBattles = await battleService.getMyBattles();
        if (!active) return;
        const targetId = Number(profile.id);
        const filtered = isOwnProfile
          ? myBattles || []
          : (myBattles || []).filter(
              (b) => b.challengerId === targetId || b.opponentId === targetId
            );
        filtered.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setBattles(filtered);
      } catch (err) {
        console.error('Failed to load profile battles:', err);
      } finally {
        if (active) setLoadingBattles(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab, profile, isOwnProfile]);

  // Load connections when viewing own profile (or Connections tab)
  const loadConnectionsData = async () => {
    if (!isOwnProfile) return;
    try {
      setLoadingConnections(true);
      const [friendsData, recData, sentData] = await Promise.all([
        friendService.getFriends(),
        friendService.getPendingRequestsReceived(),
        friendService.getPendingRequestsSent(),
      ]);
      setFriends(friendsData || []);
      setReceivedRequests(recData || []);
      setSentRequests(sentData || []);
    } catch (err) {
      console.error('Failed to load connections:', err);
    } finally {
      setLoadingConnections(false);
    }
  };

  useEffect(() => {
    if (isOwnProfile && profile) {
      loadConnectionsData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwnProfile, profile?.id]);

  const handleSelectTab = (tab: ProfileTabKey) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    if (tab === 'posts') {
      next.delete('tab');
    } else {
      next.set('tab', tab);
    }
    setSearchParams(next, { replace: true });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    try {
      setUploadingAvatar(true);
      const url = await profileService.uploadAvatar(profile.id, file);
      setProfile((prev) => (prev ? { ...prev, avatar: url } : prev));
      setToast({ message: 'Profile photo updated!', type: 'success' });
    } catch (err) {
      console.error('Avatar upload failed:', err);
      setToast({ message: 'Failed to upload profile photo.', type: 'error' });
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    try {
      setUploadingCover(true);
      const url = await profileService.uploadCoverPhoto(profile.id, file);
      setProfile((prev) => (prev ? { ...prev, coverPhoto: url } : prev));
      setToast({ message: 'Cover banner updated!', type: 'success' });
    } catch (err) {
      console.error('Cover upload failed:', err);
      setToast({ message: 'Failed to upload cover photo.', type: 'error' });
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleShareProfile = async () => {
    if (!profile) return;
    const shareUrl = `${window.location.origin}/profile?userId=${profile.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setToast({ message: 'Profile link copied to clipboard!', type: 'success' });
    } catch {
      setToast({ message: shareUrl, type: 'info' });
    }
  };

  const handleCreatePost = async (postData: {
    title: string;
    content: string;
    tags: string;
    images: File[];
  }) => {
    if (!profile) return;
    try {
      let imageUrl: string | undefined = undefined;
      if (postData.images && postData.images.length > 0) {
        const imageUrls = await profileService.uploadPostImages(profile.id, postData.images);
        imageUrl = imageUrls.join('|||');
      }

      await profileService.createPost(profile.id, {
        title: postData.title,
        content: postData.content,
        tags: postData.tags
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t),
        imageUrl,
      });

      setPostsRefreshSignal((s) => s + 1);
      setIsCreatingPost(false);
      handleSelectTab('posts');
      setToast({ message: 'Post published!', type: 'success' });
    } catch (err) {
      console.error('Error creating post:', err);
      setToast({ message: 'Failed to create post.', type: 'error' });
    }
  };

  const handleAcceptRequest = async (friendshipId: number) => {
    try {
      await friendService.acceptFriendRequest(friendshipId);
      await loadConnectionsData();
      setToast({ message: 'Friend request accepted!', type: 'success' });
    } catch {
      setToast({ message: 'Could not accept request.', type: 'error' });
    }
  };

  const handleRejectOrCancelRequest = async (friendshipId: number, isReject: boolean) => {
    try {
      if (isReject) {
        await friendService.rejectFriendRequest(friendshipId);
      } else {
        await friendService.removeFriend(friendshipId);
      }
      await loadConnectionsData();
    } catch {
      setToast({ message: 'Action failed.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="profile-page-container">
        <div className="profile-loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="profile-page-container">
        <div className="profile-error">
          <div className="error-icon">!</div>
          <h2>Unable to Load Profile</h2>
          <p>{error || 'Something went wrong. Please try again.'}</p>
          <button onClick={fetchProfile} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const fullName =
    `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || profile.username;
  const score = profile.stats?.score ?? profile.stats?.contestRating ?? 0;
  const rank = profile.stats?.rank;
  const wins = profile.stats?.battleWins ?? 0;
  const losses = profile.stats?.battleLosses ?? 0;
  const draws = profile.stats?.battleDraws ?? 0;
  const totalBattles = profile.stats?.totalBattles ?? wins + losses + draws;
  const winRate = totalBattles > 0 ? Math.round((wins / totalBattles) * 100) : 0;
  const problemsSolved = profile.stats?.problemsSolved ?? 0;
  const totalSubmissions = profile.stats?.totalSubmissions ?? 0;
  const acceptanceRate = profile.stats?.acceptanceRate ?? 0;
  const totalXp = profile.stats?.totalXp ?? 0;

  const joinedLabel = new Date(profile.joinedDate).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const getBattleResultForViewer = (battle: Battle, viewerId: number) => {
    if (battle.status !== 'COMPLETED') return battle.status;
    if (battle.battleType === 'SELF') return battle.winnerId ? 'Solved' : 'Unsolved';
    if (!battle.winnerId) return 'Draw';
    return battle.winnerId === viewerId ? 'Victory' : 'Defeat';
  };

  const getBattlePillStyle = (result: string): React.CSSProperties => {
    switch (result) {
      case 'Victory':
      case 'Solved':
        return { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' };
      case 'Defeat':
      case 'Unsolved':
        return { background: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3' };
      case 'Draw':
        return { background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' };
      default:
        return { background: '#f4f4f5', color: '#52525b', border: '1px solid #e4e4e7' };
    }
  };

  const isTwoColumnTab = activeTab === 'posts' || activeTab === 'overview';

  return (
    <div className="profile-page-container">
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="profile-main-content">
        {/* ================= HERO PROFILE HEADER ================= */}
        <section ref={headerRef} className="profile-header-section">
          <div
            className="cover-photo"
            style={
              profile.coverPhoto
                ? { backgroundImage: `url(${profile.coverPhoto})` }
                : undefined
            }
          >
            {!profile.coverPhoto && <FuturisticCoverVector username={profile.username} />}
            <div className="cover-vignette" />

            <div className="cover-telemetry-tag">
              <span className="cover-telemetry-dot" />
              <span>
                {rank ? `Rank #${rank} · ` : ''}
                {score} PTS
              </span>
            </div>

            {isOwnProfile && (
              <>
                <button
                  type="button"
                  className="cover-edit-btn"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                >
                  <i className="fas fa-camera" aria-hidden="true"></i>
                  <span>{uploadingCover ? 'Uploading...' : 'Change Cover'}</span>
                </button>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleCoverUpload}
                />
              </>
            )}
          </div>

          <div className="profile-header-body">
            {/* Top Row: Overlapping Avatar on Left, Actions on Right */}
            <div className="profile-top-row">
              <div className="avatar-container">
                {profile.avatar ? (
                  <img src={profile.avatar} alt={fullName} className="avatar-image" />
                ) : (
                  <div className="avatar-placeholder">
                    <span>{fullName.charAt(0).toUpperCase()}</span>
                  </div>
                )}

                {isOwnProfile && (
                  <>
                    <button
                      type="button"
                      className="avatar-edit-btn"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      title="Change profile photo"
                      aria-label="Change profile photo"
                    >
                      <i
                        className={uploadingAvatar ? 'fas fa-spinner fa-spin' : 'fas fa-camera'}
                        aria-hidden="true"
                      ></i>
                    </button>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleAvatarUpload}
                    />
                  </>
                )}
              </div>

              <div className="profile-actions">
                {isOwnProfile ? (
                  <>
                    <button
                      type="button"
                      className="profile-btn profile-btn--primary"
                      onClick={() => setIsCreatingPost(true)}
                    >
                      <i className="fas fa-pen-nib" aria-hidden="true"></i>
                      <span>New Post</span>
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn--secondary"
                      onClick={() => navigate('/settings')}
                    >
                      <i className="fas fa-sliders" aria-hidden="true"></i>
                      <span>Edit Profile</span>
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn--secondary profile-btn--icon"
                      onClick={handleShareProfile}
                      title="Copy profile link"
                      aria-label="Copy profile link"
                    >
                      <i className="fas fa-link" aria-hidden="true"></i>
                    </button>
                  </>
                ) : (
                  <>
                    {userId && (
                      <AddFriendButton
                        userId={Number(userId)}
                        username={profile.username}
                        onStatusChange={fetchProfile}
                      />
                    )}
                    <button
                      type="button"
                      className="profile-btn profile-btn--secondary"
                      onClick={() => navigate('/battles/create')}
                    >
                      <i className="fas fa-bolt" style={{ color: '#d97706' }} aria-hidden="true"></i>
                      <span>Challenge</span>
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn--secondary profile-btn--icon"
                      onClick={handleShareProfile}
                      title="Copy profile link"
                      aria-label="Copy profile link"
                    >
                      <i className="fas fa-link" aria-hidden="true"></i>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Identity Block — strictly below cover & avatar */}
            <div className="profile-identity">
              <div className="profile-name-row">
                <h1 className="profile-name">{fullName}</h1>
                <span className="profile-handle-pill">@{profile.username}</span>
                {profile.isAdmin && (
                  <span className="profile-role-badge profile-role-badge--admin">
                    <i className="fas fa-shield-halved" aria-hidden="true"></i> Admin
                  </span>
                )}
                {profile.isContributor && (
                  <span className="profile-role-badge profile-role-badge--contributor">
                    <i className="fas fa-code-branch" aria-hidden="true"></i> Contributor
                  </span>
                )}
              </div>

              <p className="profile-title">
                {profile.title || 'Competitive Programmer · LearnMatrix Member'}
              </p>

              {profile.bio ? (
                <p className="profile-bio-inline">{profile.bio}</p>
              ) : isOwnProfile ? (
                <p className="profile-bio-empty">
                  No bio added yet —{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/settings')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#09090b',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    add one in Settings
                  </button>
                  .
                </p>
              ) : null}

              <div className="profile-meta-row">
                <div className="profile-meta-items">
                  {profile.company && (
                    <span className="profile-meta-item">
                      <i className="fas fa-building" aria-hidden="true"></i>
                      <span>{profile.company}</span>
                    </span>
                  )}
                  {profile.location && (
                    <span className="profile-meta-item">
                      <LocationIcon />
                      <span>{profile.location}</span>
                    </span>
                  )}
                  {profile.website && (
                    <span className="profile-meta-item">
                      <WebsiteIcon />
                      <a href={profile.website} target="_blank" rel="noopener noreferrer">
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </span>
                  )}
                  {profile.email && (
                    <span className="profile-meta-item">
                      <EmailIcon />
                      <span>{profile.email}</span>
                    </span>
                  )}
                  <span className="profile-meta-item">
                    <i className="far fa-calendar" aria-hidden="true"></i>
                    <span>Joined {joinedLabel}</span>
                  </span>
                </div>

                {(profile.github || profile.linkedin || profile.twitter || profile.facebook) && (
                  <div className="social-section">
                    {profile.github && (
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-btn"
                        aria-label="GitHub"
                        title="GitHub"
                      >
                        <GithubIcon />
                      </a>
                    )}
                    {profile.linkedin && (
                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-btn"
                        aria-label="LinkedIn"
                        title="LinkedIn"
                      >
                        <LinkedinIcon />
                      </a>
                    )}
                    {profile.twitter && (
                      <a
                        href={profile.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-btn"
                        aria-label="X / Twitter"
                        title="X / Twitter"
                      >
                        <TwitterIcon />
                      </a>
                    )}
                    {profile.facebook && (
                      <a
                        href={profile.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-btn"
                        aria-label="Facebook"
                        title="Facebook"
                      >
                        <FacebookIcon />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 4-Column KPI Strip */}
            <div className="profile-kpi-strip">
              <div
                className="profile-kpi-card profile-kpi-card--dark"
                onClick={() => navigate('/leaderboard')}
                style={{ cursor: 'pointer' }}
                title="View Global Leaderboard"
              >
                <span className="profile-kpi-label">
                  <i className="fas fa-trophy" style={{ color: '#fbbf24' }} aria-hidden="true"></i>
                  Battle Score
                </span>
                <div className="profile-kpi-value">
                  <span style={{ color: score < 0 ? '#fda4af' : '#ffffff' }}>{score} pts</span>
                  {rank && <span className="profile-kpi-sub">Rank #{rank}</span>}
                </div>
              </div>

              <div
                className="profile-kpi-card"
                onClick={() => handleSelectTab('battles')}
                style={{ cursor: 'pointer' }}
              >
                <span className="profile-kpi-label">Battle Record</span>
                <div className="profile-kpi-value" style={{ fontSize: '1.1rem' }}>
                  <span style={{ color: '#047857' }}>{wins}W</span>
                  <span style={{ color: '#be123c' }}>{losses}L</span>
                  <span style={{ color: '#b45309' }}>{draws}D</span>
                  <span className="profile-kpi-sub">({winRate}%)</span>
                </div>
              </div>

              <div
                className="profile-kpi-card"
                onClick={() => handleSelectTab('submissions')}
                style={{ cursor: 'pointer' }}
              >
                <span className="profile-kpi-label">Problems Solved</span>
                <div className="profile-kpi-value">
                  <span>{problemsSolved}</span>
                  <span className="profile-kpi-sub" style={{ color: '#047857' }}>
                    {acceptanceRate}% AC
                  </span>
                </div>
              </div>

              <div className="profile-kpi-card">
                <span className="profile-kpi-label">Total Activity</span>
                <div className="profile-kpi-value">
                  <span>{totalSubmissions}</span>
                  <span className="profile-kpi-sub">subs · {totalXp} XP</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PROFILE TABS BAR ================= */}
        <nav ref={tabsRef} className="profile-tabs-bar" aria-label="Profile sections">
          <button
            type="button"
            className={`profile-tab-item ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => handleSelectTab('posts')}
          >
            <i className="fas fa-newspaper" aria-hidden="true"></i>
            <span>Posts</span>
            {postsCount !== null && <span className="profile-tab-count">{postsCount}</span>}
          </button>

          <button
            type="button"
            className={`profile-tab-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleSelectTab('overview')}
          >
            <i className="fas fa-layer-group" aria-hidden="true"></i>
            <span>Overview</span>
          </button>

          <button
            type="button"
            className={`profile-tab-item ${activeTab === 'submissions' ? 'active' : ''}`}
            onClick={() => handleSelectTab('submissions')}
          >
            <i className="fas fa-code" aria-hidden="true"></i>
            <span>Submissions</span>
            <span className="profile-tab-count">{totalSubmissions}</span>
          </button>

          <button
            type="button"
            className={`profile-tab-item ${activeTab === 'battles' ? 'active' : ''}`}
            onClick={() => handleSelectTab('battles')}
          >
            <i className="fas fa-trophy" aria-hidden="true"></i>
            <span>Battles</span>
            <span className="profile-tab-count">{totalBattles}</span>
          </button>

          <button
            type="button"
            className={`profile-tab-item ${activeTab === 'connections' ? 'active' : ''}`}
            onClick={() => handleSelectTab('connections')}
          >
            <i className="fas fa-user-group" aria-hidden="true"></i>
            <span>Connections</span>
            {isOwnProfile && (
              <span
                className="profile-tab-count"
                style={
                  receivedRequests.length > 0 && activeTab !== 'connections'
                    ? { background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }
                    : undefined
                }
              >
                {friends.length}
                {receivedRequests.length > 0 ? ` +${receivedRequests.length}` : ''}
              </span>
            )}
          </button>
        </nav>

        {/* ================= PROFILE TAB CONTENT ================= */}
        <div className={`profile-content-wrapper ${isTwoColumnTab ? '' : 'full-width'}`}>
          <div className="profile-main-column">
            {/* ---- TAB 1: POSTS ---- */}
            {activeTab === 'posts' && (
              <>
                {isOwnProfile && (
                  <PostComposer profile={profile} onOpen={() => setIsCreatingPost(true)} />
                )}
                <div className="posts-section">
                  <PostsList
                    profile={profile}
                    refreshSignal={postsRefreshSignal}
                    currentUserId={currentUserId}
                    onPostsLoaded={(count) => setPostsCount(count)}
                  />
                </div>
              </>
            )}

            {/* ---- TAB 2: OVERVIEW ---- */}
            {activeTab === 'overview' && (
              <>
                <div className="profile-panel-card">
                  <div className="profile-panel-head">
                    <h2 className="profile-panel-title">
                      <i className="fas fa-chart-pie" aria-hidden="true"></i>
                      Competitive & Coding Breakdown
                    </h2>
                    <button
                      type="button"
                      className="profile-panel-link"
                      onClick={() => navigate('/leaderboard')}
                    >
                      Leaderboard →
                    </button>
                  </div>

                  <div className="profile-breakdown-grid">
                    <div className="profile-SubCard">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          marginBottom: '6px',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: '#52525b',
                            textTransform: 'uppercase',
                          }}
                        >
                          Battle Outcomes ({totalBattles})
                        </span>
                        <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
                          {winRate}% Win Rate
                        </strong>
                      </div>

                      <div className="profile-split-bar">
                        {totalBattles > 0 ? (
                          <>
                            {wins > 0 && (
                              <span
                                className="profile-split-seg--win"
                                style={{ width: `${(wins / totalBattles) * 100}%` }}
                              />
                            )}
                            {draws > 0 && (
                              <span
                                className="profile-split-seg--draw"
                                style={{ width: `${(draws / totalBattles) * 100}%` }}
                              />
                            )}
                            {losses > 0 && (
                              <span
                                className="profile-split-seg--loss"
                                style={{ width: `${(losses / totalBattles) * 100}%` }}
                              />
                            )}
                          </>
                        ) : (
                          <span style={{ width: '100%', background: '#e4e4e7' }} />
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                        }}
                      >
                        <span style={{ color: '#047857' }}>{wins} Wins</span>
                        <span style={{ color: '#b45309' }}>{draws} Draws</span>
                        <span style={{ color: '#be123c' }}>{losses} Losses</span>
                      </div>
                    </div>

                    <div className="profile-SubCard">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          marginBottom: '6px',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: '#52525b',
                            textTransform: 'uppercase',
                          }}
                        >
                          Judge Accuracy
                        </span>
                        <strong
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.9rem',
                            color: '#047857',
                          }}
                        >
                          {acceptanceRate}% Accepted
                        </strong>
                      </div>

                      <div className="profile-split-bar">
                        <span
                          className="profile-split-seg--win"
                          style={{ width: `${Math.min(100, Math.max(0, acceptanceRate))}%` }}
                        />
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#3f3f46',
                        }}
                      >
                        <span>{problemsSolved} Solved</span>
                        <span>{totalSubmissions} Submissions</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="profile-panel-card">
                  <div className="profile-panel-head">
                    <h2 className="profile-panel-title">
                      <i className="fas fa-user-astronaut" aria-hidden="true"></i>
                      About & Contact
                    </h2>
                    {isOwnProfile && (
                      <button
                        type="button"
                        className="profile-panel-link"
                        onClick={() => navigate('/settings')}
                      >
                        Edit Details →
                      </button>
                    )}
                  </div>

                  <p
                    style={{
                      margin: '0 0 16px',
                      color: '#27272a',
                      lineHeight: 1.65,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {profile.bio || 'No bio written yet.'}
                  </p>

                  <div className="profile-meta-items">
                    {profile.email && (
                      <span className="profile-meta-item">
                        <EmailIcon /> <span>{profile.email}</span>
                      </span>
                    )}
                    {profile.phone && (
                      <span className="profile-meta-item">
                        <PhoneIcon /> <span>{profile.phone}</span>
                      </span>
                    )}
                    {profile.website && (
                      <span className="profile-meta-item">
                        <WebsiteIcon />
                        <a href={profile.website} target="_blank" rel="noopener noreferrer">
                          {profile.website.replace(/^https?:\/\//, '')}
                        </a>
                      </span>
                    )}
                    {profile.company && (
                      <span className="profile-meta-item">
                        <i className="fas fa-building" aria-hidden="true"></i>
                        <span>{profile.company}</span>
                      </span>
                    )}
                    {profile.location && (
                      <span className="profile-meta-item">
                        <LocationIcon /> <span>{profile.location}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="profile-panel-card">
                  <div className="profile-panel-head">
                    <h2 className="profile-panel-title">
                      <i className="fas fa-code" aria-hidden="true"></i>
                      Recent Submissions
                    </h2>
                    <button
                      type="button"
                      className="profile-panel-link"
                      onClick={() => handleSelectTab('submissions')}
                    >
                      View All →
                    </button>
                  </div>
                  <Submissions userId={Number(profile.id)} limit={5} showHeader={false} />
                </div>
              </>
            )}

            {/* ---- TAB 3: SUBMISSIONS ---- */}
            {activeTab === 'submissions' && (
              <div className="profile-panel-card">
                <div className="profile-panel-head">
                  <h2 className="profile-panel-title">
                    <i className="fas fa-code" aria-hidden="true"></i>
                    Code Submissions ({totalSubmissions})
                  </h2>
                  <button
                    type="button"
                    className="profile-btn profile-btn--secondary"
                    onClick={() => navigate('/online-judge')}
                  >
                    Open Online Judge
                  </button>
                </div>
                <Submissions userId={Number(profile.id)} limit={12} showHeader={false} />
              </div>
            )}

            {/* ---- TAB 4: BATTLES ---- */}
            {activeTab === 'battles' && (
              <div className="profile-panel-card">
                <div className="profile-panel-head">
                  <div>
                    <h2 className="profile-panel-title">
                      <i className="fas fa-trophy" style={{ color: '#d97706' }} aria-hidden="true"></i>
                      {isOwnProfile
                        ? 'Battle Match History'
                        : `Head-to-Head Battles vs @${profile.username}`}
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#52525b' }}>
                      Score:{' '}
                      <strong style={{ color: score < 0 ? '#be123c' : '#09090b' }}>
                        {score} pts
                      </strong>{' '}
                      {rank ? `· Rank #${rank} ` : ''}·{' '}
                      <span style={{ color: '#047857', fontWeight: 700 }}>{wins}W</span> /{' '}
                      <span style={{ color: '#be123c', fontWeight: 700 }}>{losses}L</span> /{' '}
                      <span style={{ color: '#b45309', fontWeight: 700 }}>{draws}D</span>
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="profile-btn profile-btn--secondary"
                      onClick={() => navigate('/leaderboard')}
                    >
                      Leaderboard
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn--primary"
                      onClick={() => navigate('/battles/create')}
                    >
                      New Battle
                    </button>
                  </div>
                </div>

                {loadingBattles ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>
                    Loading battles...
                  </div>
                ) : battles.length === 0 ? (
                  <div
                    style={{
                      padding: '44px 20px',
                      textAlign: 'center',
                      background: '#fafafa',
                      border: '1px dashed #d4d4d8',
                      borderRadius: '12px',
                      color: '#52525b',
                    }}
                  >
                    <p style={{ margin: '0 0 12px' }}>
                      {isOwnProfile
                        ? 'No battles played yet. Jump into an arena match to earn Battle Score!'
                        : `You haven't battled @${profile.username} yet.`}
                    </p>
                    <button
                      type="button"
                      className="profile-btn profile-btn--primary"
                      onClick={() => navigate('/battles/create')}
                    >
                      {isOwnProfile ? 'Start a Battle' : `Challenge @${profile.username}`}
                    </button>
                  </div>
                ) : (
                  <div className="profile-battles-table-wrap">
                    <table className="profile-battles-table">
                      <thead>
                        <tr>
                          <th>Problem</th>
                          <th>Mode / Opponent</th>
                          <th>Submissions</th>
                          <th>Score Delta</th>
                          <th>Result</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {battles.map((b) => {
                          const viewerNum = Number(currentUserId || profile.id);
                          const isChallenger = b.challengerId === viewerNum;
                          const delta = isChallenger
                            ? (b.challengerScoreChange ?? 0)
                            : (b.opponentScoreChange ?? 0);
                          const resultLabel = getBattleResultForViewer(b, viewerNum);
                          const otherHandle = isChallenger
                            ? b.opponentUsername
                            : b.challengerUsername;
                          const subsText =
                            b.battleType === 'SELF'
                              ? `${b.challengerSubmissionCount ?? 0}`
                              : isChallenger
                                ? `${b.challengerSubmissionCount ?? 0} vs ${b.opponentSubmissionCount ?? 0}`
                                : `${b.opponentSubmissionCount ?? 0} vs ${b.challengerSubmissionCount ?? 0}`;

                          return (
                            <tr
                              key={b.battleId}
                              className={b.status === 'COMPLETED' ? 'is-clickable' : ''}
                              onClick={() => b.status === 'COMPLETED' && setSelectedBattle(b)}
                            >
                              <td>
                                <div style={{ fontWeight: 700 }}>{b.problemTitle}</div>
                                {b.winReason && (
                                  <div style={{ fontSize: '0.75rem', color: '#71717a' }}>
                                    {b.winReason}
                                  </div>
                                )}
                              </td>
                              <td>
                                {b.battleType === 'SELF'
                                  ? 'Solo Challenge'
                                  : `vs @${otherHandle || 'opponent'}`}
                              </td>
                              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                                {b.status === 'COMPLETED' ? subsText : '—'}
                              </td>
                              <td
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: 700,
                                  color:
                                    delta > 0 ? '#047857' : delta < 0 ? '#be123c' : '#71717a',
                                }}
                              >
                                {b.status === 'COMPLETED'
                                  ? `${delta > 0 ? '+' : ''}${delta} pts`
                                  : '—'}
                              </td>
                              <td>
                                <span
                                  style={{
                                    ...getBattlePillStyle(resultLabel),
                                    padding: '3px 10px',
                                    borderRadius: '999px',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                  }}
                                >
                                  {resultLabel}
                                </span>
                              </td>
                              <td style={{ color: '#71717a', fontSize: '0.82rem' }}>
                                {new Date(b.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ---- TAB 5: CONNECTIONS ---- */}
            {activeTab === 'connections' && (
              <div className="profile-panel-card">
                {isOwnProfile ? (
                  <>
                    <div className="profile-panel-head">
                      <h2 className="profile-panel-title">
                        <i className="fas fa-user-group" aria-hidden="true"></i>
                        Connections & Requests
                      </h2>
                      <button
                        type="button"
                        className="profile-btn profile-btn--secondary"
                        onClick={() => navigate('/friends')}
                      >
                        Find Friends
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        gap: '4px',
                        padding: '4px',
                        background: '#f4f4f5',
                        border: '1px solid #e4e4e7',
                        borderRadius: '10px',
                        marginBottom: '18px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setConnFilter('friends')}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '7px',
                          border:
                            connFilter === 'friends'
                              ? '1px solid #e4e4e7'
                              : '1px solid transparent',
                          boxShadow:
                            connFilter === 'friends' ? '0 1px 2px rgba(9,9,11,0.06)' : 'none',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          background: connFilter === 'friends' ? '#ffffff' : 'transparent',
                          color: connFilter === 'friends' ? '#09090b' : '#52525b',
                        }}
                      >
                        Friends ({friends.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setConnFilter('received')}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '7px',
                          border:
                            connFilter === 'received'
                              ? '1px solid #e4e4e7'
                              : '1px solid transparent',
                          boxShadow:
                            connFilter === 'received' ? '0 1px 2px rgba(9,9,11,0.06)' : 'none',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          background: connFilter === 'received' ? '#ffffff' : 'transparent',
                          color:
                            connFilter === 'received'
                              ? '#09090b'
                              : receivedRequests.length > 0
                                ? '#b45309'
                                : '#52525b',
                        }}
                      >
                        Received ({receivedRequests.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setConnFilter('sent')}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '7px',
                          border:
                            connFilter === 'sent' ? '1px solid #e4e4e7' : '1px solid transparent',
                          boxShadow:
                            connFilter === 'sent' ? '0 1px 2px rgba(9,9,11,0.06)' : 'none',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          background: connFilter === 'sent' ? '#ffffff' : 'transparent',
                          color: connFilter === 'sent' ? '#09090b' : '#52525b',
                        }}
                      >
                        Sent ({sentRequests.length})
                      </button>
                    </div>

                    {loadingConnections ? (
                      <div style={{ padding: '32px', textAlign: 'center', color: '#71717a' }}>
                        Loading connections...
                      </div>
                    ) : (() => {
                        const list =
                          connFilter === 'friends'
                            ? friends
                            : connFilter === 'received'
                              ? receivedRequests
                              : sentRequests;

                        if (list.length === 0) {
                          return (
                            <div
                              style={{
                                padding: '40px 20px',
                                textAlign: 'center',
                                background: '#fafafa',
                                border: '1px dashed #d4d4d8',
                                borderRadius: '12px',
                                color: '#71717a',
                              }}
                            >
                              No{' '}
                              {connFilter === 'friends'
                                ? 'friends yet'
                                : connFilter === 'received'
                                  ? 'incoming requests'
                                  : 'outgoing requests'}
                              .
                            </div>
                          );
                        }

                        return (
                          <div className="profile-connections-grid">
                            {list.map((u) => (
                              <div key={u.friendshipId} className="profile-connection-card">
                                {u.profilePictureUrl ? (
                                  <img
                                    src={u.profilePictureUrl}
                                    alt={u.fullName}
                                    className="profile-connection-avatar"
                                    onClick={() => navigate(`/profile?userId=${u.userId}`)}
                                  />
                                ) : (
                                  <div
                                    className="profile-connection-avatar"
                                    onClick={() => navigate(`/profile?userId=${u.userId}`)}
                                  >
                                    {u.fullName.charAt(0).toUpperCase()}
                                  </div>
                                )}

                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div
                                    onClick={() => navigate(`/profile?userId=${u.userId}`)}
                                    style={{
                                      fontWeight: 700,
                                      color: '#09090b',
                                      cursor: 'pointer',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    }}
                                  >
                                    {u.fullName}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: '0.78rem',
                                      color: '#71717a',
                                      fontFamily: 'var(--font-mono)',
                                    }}
                                  >
                                    @{u.username}
                                    {u.score !== undefined ? ` · ${u.score} pts` : ''}
                                  </div>
                                </div>

                                {connFilter === 'friends' && (
                                  <button
                                    type="button"
                                    className="profile-btn profile-btn--secondary profile-btn--icon"
                                    onClick={() => navigate(`/chat?recipient=${u.username}`)}
                                    title={`Message @${u.username}`}
                                  >
                                    <i className="fas fa-comment" aria-hidden="true"></i>
                                  </button>
                                )}

                                {connFilter === 'received' && (
                                  <div style={{ display: 'flex', gap: '6px' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleAcceptRequest(u.friendshipId)}
                                      style={{
                                        padding: '6px 10px',
                                        borderRadius: '8px',
                                        border: '1px solid #a7f3d0',
                                        background: '#ecfdf5',
                                        color: '#047857',
                                        fontWeight: 700,
                                        fontSize: '0.78rem',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Accept
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRejectOrCancelRequest(u.friendshipId, true)
                                      }
                                      style={{
                                        padding: '6px 10px',
                                        borderRadius: '8px',
                                        border: '1px solid #fecdd3',
                                        background: '#fff1f2',
                                        color: '#be123c',
                                        fontWeight: 700,
                                        fontSize: '0.78rem',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Decline
                                    </button>
                                  </div>
                                )}

                                {connFilter === 'sent' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRejectOrCancelRequest(u.friendshipId, false)
                                    }
                                    style={{
                                      padding: '6px 10px',
                                      borderRadius: '8px',
                                      border: '1px solid #e4e4e7',
                                      background: '#ffffff',
                                      color: '#52525b',
                                      fontWeight: 600,
                                      fontSize: '0.78rem',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                  </>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <h2 className="profile-panel-title">Connect with @{profile.username}</h2>
                      <p style={{ margin: '6px 0 0', color: '#52525b', fontSize: '0.9rem' }}>
                        Add @{profile.username} as a friend to chat directly and send 1v1 coding
                        battle invitations.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {userId && (
                        <AddFriendButton
                          userId={Number(userId)}
                          username={profile.username}
                          onStatusChange={fetchProfile}
                        />
                      )}
                      <button
                        type="button"
                        className="profile-btn profile-btn--secondary"
                        onClick={() => navigate('/battles/create')}
                      >
                        <i className="fas fa-bolt" style={{ color: '#d97706' }} aria-hidden="true"></i>
                        <span>Challenge to Battle</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {isTwoColumnTab && (
            <ProfileSidebar
              ref={sidebarRef}
              profile={profile}
              isOwnProfile={isOwnProfile}
              onSelectTab={handleSelectTab}
            />
          )}
        </div>
      </main>

      {isCreatingPost && (
        <PostModal
          isOpen={isCreatingPost}
          onClose={() => setIsCreatingPost(false)}
          onSubmit={handleCreatePost}
        />
      )}

      {selectedBattle && (
        <BattleResultsModal
          battle={selectedBattle}
          currentUserId={Number(currentUserId || profile.id)}
          onClose={() => setSelectedBattle(null)}
        />
      )}

      <Footer />
    </div>
  );
};

const LocationIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const EmailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);

const PhoneIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const WebsiteIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="2" y1="12" x2="22" y2="12"></line>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
  </svg>
);

const GithubIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const TwitterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FacebookIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036c-2.148 0-2.797 1.603-2.797 2.898v1.074h5.37l-.785 3.668h-4.585v7.98H9.1z"></path>
  </svg>
);

export default Profile;
