import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { profileService, UserProfile } from '../../services/profileService';
import battleService, { LeaderboardEntry } from '../../services/battleService';
import { onlineJudgeService, Problem as OJProblem } from '../../services/onlineJudgeService';
import {
  ProblemMix,
  ReviewOutcomes,
  ScoreTelemetryGraph,
  WeeklyIntake,
} from './AdminCharts';
import Footer from '../home/footer/footer';
import './AdminDashboard.css';
import './AdminConsole.css';

interface Application {
  id: number;
  userId: number;
  username?: string;
  fullName?: string;
  profilePictureUrl?: string;
  motivation: string;
  experience?: string;
  portfolioUrl?: string;
  githubProfile?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  adminNotes?: string;
}

interface AdminProblem {
  problemId: number;
  createdBy: number;
  creatorUsername?: string;
  creatorFullName?: string;
  creatorProfilePictureUrl?: string;
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  rejectionReason?: string;
}

interface AdminDashboardProps {
  embedded?: boolean;
}

type Tab = 'overview' | 'applications' | 'problems' | 'contributors';
type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'overview', label: 'Overview', icon: 'fa-chart-line' },
  { key: 'applications', label: 'Applications', icon: 'fa-file-signature' },
  { key: 'problems', label: 'Problems', icon: 'fa-code' },
  { key: 'contributors', label: 'Contributors', icon: 'fa-users' },
];

const STATUS_ICON = {
  PENDING: 'fa-hourglass-half',
  APPROVED: 'fa-check',
  REJECTED: 'fa-xmark',
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ embedded = false }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [applications, setApplications] = useState<Application[]>([]);
  const [problems, setProblems] = useState<AdminProblem[]>([]);
  const [ojProblems, setOjProblems] = useState<OJProblem[]>([]);
  const [contributors, setContributors] = useState<UserProfile[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(
    null
  );

  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [viewModal, setViewModal] = useState<
    | { type: 'application'; data: Application }
    | { type: 'problem'; data: AdminProblem }
    | null
  >(null);

  const [filterStatus, setFilterStatus] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const [appsRes, probsRes, contribsRes, lbRes, ojRes] = await Promise.allSettled([
        profileService.getAdminApplications(),
        profileService.getAdminProblems(),
        profileService.getContributors(),
        battleService.getLeaderboard(25),
        onlineJudgeService.getProblems(0, 100),
      ]);

      if (appsRes.status === 'fulfilled') setApplications(appsRes.value || []);
      if (probsRes.status === 'fulfilled') setProblems(probsRes.value || []);
      if (contribsRes.status === 'fulfilled') setContributors(contribsRes.value || []);
      if (lbRes.status === 'fulfilled') setLeaderboard(lbRes.value || []);
      if (ojRes.status === 'fulfilled') {
        const list = ojRes.value?.content || ojRes.value || [];
        setOjProblems(Array.isArray(list) ? list : []);
      }

      if (appsRes.status === 'rejected' && probsRes.status === 'rejected') {
        setMessage({
          text: 'Failed to load admin records. Make sure you are signed in with an Admin account.',
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Map slug -> OJ problem stats (acceptanceRate, totalSubmissions)
  const ojStatsBySlug = useMemo(() => {
    const map = new Map<string, OJProblem>();
    ojProblems.forEach((p) => map.set(p.slug, p));
    return map;
  }, [ojProblems]);

  // --- Actions ---
  const handleApproveApplication = async (id: number) => {
    try {
      await profileService.approveApplication(id, actionNotes);
      setMessage({ text: 'Application approved successfully.', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch {
      setMessage({ text: 'Failed to approve application.', type: 'error' });
    }
  };

  const handleRejectApplication = async (id: number) => {
    if (!actionNotes.trim()) {
      setMessage({ text: 'Please provide a reason for rejection.', type: 'error' });
      return;
    }
    try {
      await profileService.rejectApplication(id, actionNotes);
      setMessage({ text: 'Application rejected.', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch {
      setMessage({ text: 'Failed to reject application.', type: 'error' });
    }
  };

  const handleApproveProblem = async (id: number) => {
    try {
      await profileService.approveProblem(id, actionNotes);
      setMessage({ text: 'Problem approved successfully.', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch {
      setMessage({ text: 'Failed to approve problem.', type: 'error' });
    }
  };

  const handleRejectProblem = async (id: number) => {
    if (!actionNotes.trim()) {
      setMessage({ text: 'Please provide a reason for rejection.', type: 'error' });
      return;
    }
    try {
      await profileService.rejectProblem(id, actionNotes);
      setMessage({ text: 'Problem rejected.', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch {
      setMessage({ text: 'Failed to reject problem.', type: 'error' });
    }
  };

  const handleDeleteProblem = async (id: number) => {
    if (!window.confirm('Are you sure you want to permanently delete this problem?')) return;
    try {
      await profileService.deleteProblem(id);
      setMessage({ text: 'Problem deleted successfully.', type: 'success' });
      loadData();
    } catch {
      setMessage({ text: 'Failed to delete problem.', type: 'error' });
    }
  };

  const handleRevokeContributor = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke contributor status from this user?'))
      return;
    try {
      await profileService.revokeContributor(id);
      setMessage({ text: 'Contributor status revoked.', type: 'success' });
      loadData();
    } catch {
      setMessage({ text: 'Failed to revoke contributor status.', type: 'error' });
    }
  };

  // --- Computed Metrics ---
  const pendingApps = applications.filter((a) => a.status === 'PENDING');
  const pendingProblems = problems.filter((p) => p.status === 'PENDING');
  const approvedProblemsCount = problems.filter((p) => p.status === 'APPROVED').length;
  const approvedAppsCount = applications.filter((a) => a.status === 'APPROVED').length;
  const totalBattleParticipations = leaderboard.reduce((acc, u) => acc + u.totalBattles, 0);

  const statusBadge = (status: Application['status']) => (
    <span className={`adm-badge adm-status-text-${status.toLowerCase()}`}>
      <i className={`fas ${STATUS_ICON[status]}`} aria-hidden="true" />
      {status}
    </span>
  );

  const difficultyBadge = (difficulty: AdminProblem['difficulty']) => (
    <span className={`adm-diff adm-diff--${difficulty.toLowerCase()}`}>{difficulty}</span>
  );

  const openTab = (tab: Tab, filter: StatusFilter = 'ALL') => {
    setActiveTab(tab);
    setFilterStatus(filter);
    setSelectedItem(null);
    setSearchQuery('');
  };

  const reviewForm = (onApprove: () => void, onReject: () => void) => (
    <div className="adm-review">
      <textarea
        value={actionNotes}
        onChange={(e) => setActionNotes(e.target.value)}
        placeholder="Admin review notes (required when rejecting)…"
        aria-label="Review notes"
      />
      <div className="adm-actions">
        <button className="adm-btn adm-btn--good" onClick={onApprove}>
          <i className="fas fa-check" aria-hidden="true" /> Approve
        </button>
        <button className="adm-btn adm-btn--bad" onClick={onReject}>
          <i className="fas fa-xmark" aria-hidden="true" /> Reject
        </button>
        <button className="adm-btn adm-btn--ghost" onClick={() => setSelectedItem(null)}>
          Cancel
        </button>
      </div>
    </div>
  );

  const toolbar = (placeholder: string, showStatusFilter = true) => (
    <div className="adm-toolbar">
      {showStatusFilter && (
        <div className="adm-filter" role="group" aria-label="Filter by status">
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as StatusFilter[]).map((s) => (
            <button
              key={s}
              className={filterStatus === s ? 'is-on' : ''}
              aria-pressed={filterStatus === s}
              onClick={() => setFilterStatus(s)}
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      )}
      <div className="adm-search-wrap">
        <i className="fas fa-magnifying-glass" aria-hidden="true" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="adm-search-input"
        />
      </div>
    </div>
  );

  // --- Views ---
  const renderOverview = () => (
    <>
      {/* KPI Summary Tiles */}
      <div className="adm-kpis">
        <section className="adm-panel adm-hero">
          <div className="adm-hero-top">
            <p className="adm-eyebrow adm-eyebrow--light">Action Required</p>
            <span className="adm-live-chip">LIVE QUEUE</span>
          </div>
          <div className="adm-hero-value">{pendingApps.length + pendingProblems.length}</div>
          <p className="adm-hero-sub">
            {pendingProblems.length} pending problems · {pendingApps.length} pending applications
          </p>
          {(pendingProblems.length > 0 || pendingApps.length > 0) && (
            <div className="adm-hero-actions">
              {pendingProblems.length > 0 && (
                <button
                  className="adm-btn adm-btn--inverted"
                  onClick={() => openTab('problems', 'PENDING')}
                >
                  Review Problems ({pendingProblems.length})
                </button>
              )}
              {pendingApps.length > 0 && (
                <button
                  className="adm-btn adm-btn--inverted-outline"
                  onClick={() => openTab('applications', 'PENDING')}
                >
                  Review Apps ({pendingApps.length})
                </button>
              )}
            </div>
          )}
        </section>

        {[
          {
            label: 'Total Problems',
            value: problems.length,
            sub: `${approvedProblemsCount} approved`,
            icon: 'fa-code',
          },
          {
            label: 'Applications',
            value: applications.length,
            sub: `${approvedAppsCount} accepted`,
            icon: 'fa-file-signature',
          },
          {
            label: 'Contributors',
            value: contributors.length,
            sub: 'Active authors',
            icon: 'fa-users',
          },
          {
            label: 'Ranked Players',
            value: leaderboard.length,
            sub: `${totalBattleParticipations} battle entries`,
            icon: 'fa-trophy',
          },
        ].map((t) => (
          <section key={t.label} className="adm-panel adm-tile">
            <div className="adm-tile-head">
              <span className="adm-tile-icon">
                <i className={`fas ${t.icon}`} aria-hidden="true" />
              </span>
              <span className="adm-tile-label">{t.label}</span>
            </div>
            <div className="adm-tile-value">{t.value}</div>
            <div className="adm-tile-sub">{t.sub}</div>
          </section>
        ))}
      </div>

      {/* Analytics Graphs Grid */}
      <div className="adm-grid">
        <WeeklyIntake problems={problems} applications={applications} />
        <ReviewOutcomes problems={problems} applications={applications} />
        <ScoreTelemetryGraph leaderboard={leaderboard} />
        <ProblemMix problems={problems} />
      </div>

      {/* Stats Table 1: Problem Catalog & Review Statistics */}
      <section className="adm-panel adm-table-panel">
        <div className="adm-section-head">
          <div>
            <p className="adm-eyebrow">Catalog Telemetry</p>
            <h2 className="adm-chart-title">Problem Statistics &amp; Review Ledger</h2>
          </div>
          <button className="adm-btn adm-btn--ghost" onClick={() => openTab('problems')}>
            Manage All ({problems.length}) <i className="fas fa-arrow-right" aria-hidden="true" />
          </button>
        </div>

        {problems.length === 0 ? (
          <p className="adm-empty">No problems recorded yet.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Problem</th>
                  <th>Author</th>
                  <th>Difficulty</th>
                  <th>Acceptance</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="adm-th-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {problems.slice(0, 8).map((prob) => {
                  const oj = ojStatsBySlug.get(prob.slug);
                  return (
                    <tr key={prob.problemId}>
                      <td className="adm-mono">#{prob.problemId}</td>
                      <td>
                        <div className="adm-cell-primary">{prob.title}</div>
                        <div className="adm-cell-sub">/{prob.slug}</div>
                      </td>
                      <td className="adm-mono">@{prob.creatorUsername || 'system'}</td>
                      <td>{difficultyBadge(prob.difficulty)}</td>
                      <td className="adm-mono">
                        {oj ? `${oj.acceptanceRate.toFixed(1)}%` : '—'}
                      </td>
                      <td>{statusBadge(prob.status)}</td>
                      <td className="adm-mono">
                        {new Date(prob.createdAt).toLocaleDateString()}
                      </td>
                      <td className="adm-td-right">
                        <button
                          className="adm-btn adm-btn--sm"
                          onClick={() => setViewModal({ type: 'problem', data: prob })}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Stats Table 2: Top Ranked Users & Battle Telemetry */}
      <section className="adm-panel adm-table-panel">
        <div className="adm-section-head">
          <div>
            <p className="adm-eyebrow">Arena Standings</p>
            <h2 className="adm-chart-title">Player Score &amp; Battle Performance Table</h2>
          </div>
          <Link to="/leaderboard" className="adm-btn adm-btn--ghost">
            Full Leaderboard <i className="fas fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {leaderboard.length === 0 ? (
          <p className="adm-empty">No player score records yet.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>User</th>
                  <th>Score</th>
                  <th>Total XP</th>
                  <th>Battles</th>
                  <th>W / L / D</th>
                  <th>Win Rate</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.slice(0, 8).map((u) => (
                  <tr
                    key={u.userId}
                    className="adm-clickable-row"
                    onClick={() => navigate(`/profile?userId=${u.userId}`)}
                  >
                    <td className="adm-mono adm-strong">#{u.rank}</td>
                    <td>
                      <div className="adm-user-cell">
                        <img
                          src={
                            u.avatar ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                          }
                          alt=""
                          className="adm-table-avatar"
                        />
                        <div>
                          <div className="adm-cell-primary">{u.fullName || u.username}</div>
                          <div className="adm-cell-sub">@{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="adm-mono adm-strong">{u.score} pts</td>
                    <td className="adm-mono">{u.totalXp} XP</td>
                    <td className="adm-mono">{u.totalBattles}</td>
                    <td className="adm-mono">
                      {u.wins}W · {u.losses}L · {u.draws}D
                    </td>
                    <td className="adm-mono">{u.winRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );

  const renderApplications = () => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = applications.filter((app) => {
      const matchesStatus = filterStatus === 'ALL' || app.status === filterStatus;
      const matchesSearch =
        !q ||
        (app.username || '').toLowerCase().includes(q) ||
        (app.fullName || '').toLowerCase().includes(q) ||
        app.motivation.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    return (
      <>
        {toolbar('Search applicant or motivation…')}
        <section className="adm-panel adm-table-panel">
          {filtered.length === 0 ? (
            <p className="adm-empty">No applications match your filter.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Applicant</th>
                    <th>Motivation Summary</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th className="adm-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((app) => (
                    <React.Fragment key={app.id}>
                      <tr>
                        <td className="adm-mono">#{app.id}</td>
                        <td>
                          <div className="adm-cell-primary">{app.fullName || app.username}</div>
                          <div className="adm-cell-sub">@{app.username}</div>
                        </td>
                        <td className="adm-cell-truncate">
                          {app.motivation.length > 90
                            ? `${app.motivation.slice(0, 90)}…`
                            : app.motivation}
                        </td>
                        <td>{statusBadge(app.status)}</td>
                        <td className="adm-mono">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="adm-td-right">
                          <div className="adm-row-actions">
                            <button
                              className="adm-btn adm-btn--sm adm-btn--ghost"
                              onClick={() => setViewModal({ type: 'application', data: app })}
                            >
                              Details
                            </button>
                            {app.status === 'PENDING' && (
                              <button
                                className="adm-btn adm-btn--sm adm-btn--primary"
                                onClick={() =>
                                  setSelectedItem(selectedItem === app.id ? null : app.id)
                                }
                              >
                                Review
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {app.status === 'PENDING' && selectedItem === app.id && (
                        <tr className="adm-expand-row">
                          <td colSpan={6}>
                            {reviewForm(
                              () => handleApproveApplication(app.id),
                              () => handleRejectApplication(app.id)
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  };

  const renderProblems = () => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = problems.filter((p) => {
      const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.creatorUsername || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    return (
      <>
        {toolbar('Search title, slug, or author…')}
        <section className="adm-panel adm-table-panel">
          {filtered.length === 0 ? (
            <p className="adm-empty">No problems match your filter.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Problem</th>
                    <th>Author</th>
                    <th>Difficulty</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="adm-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((prob) => (
                    <React.Fragment key={prob.problemId}>
                      <tr>
                        <td className="adm-mono">#{prob.problemId}</td>
                        <td>
                          <div className="adm-cell-primary">{prob.title}</div>
                          <div className="adm-cell-sub">/{prob.slug}</div>
                        </td>
                        <td className="adm-mono">@{prob.creatorUsername || 'system'}</td>
                        <td>{difficultyBadge(prob.difficulty)}</td>
                        <td>{statusBadge(prob.status)}</td>
                        <td className="adm-mono">
                          {new Date(prob.createdAt).toLocaleDateString()}
                        </td>
                        <td className="adm-td-right">
                          <div className="adm-row-actions">
                            <button
                              className="adm-btn adm-btn--sm adm-btn--ghost"
                              onClick={() => setViewModal({ type: 'problem', data: prob })}
                            >
                              View
                            </button>
                            {prob.status === 'PENDING' && (
                              <button
                                className="adm-btn adm-btn--sm adm-btn--primary"
                                onClick={() =>
                                  setSelectedItem(
                                    selectedItem === prob.problemId ? null : prob.problemId
                                  )
                                }
                              >
                                Review
                              </button>
                            )}
                            <button
                              className="adm-btn adm-btn--sm adm-btn--icon"
                              aria-label={`Delete ${prob.title}`}
                              onClick={() => handleDeleteProblem(prob.problemId)}
                            >
                              <i className="fas fa-trash" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {prob.status === 'PENDING' && selectedItem === prob.problemId && (
                        <tr className="adm-expand-row">
                          <td colSpan={7}>
                            {reviewForm(
                              () => handleApproveProblem(prob.problemId),
                              () => handleRejectProblem(prob.problemId)
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  };

  const renderContributors = () => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = contributors.filter(
      (u) =>
        !q ||
        u.username.toLowerCase().includes(q) ||
        `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase().includes(q)
    );

    return (
      <>
        {toolbar('Search contributor…', false)}
        <section className="adm-panel adm-table-panel">
          {filtered.length === 0 ? (
            <p className="adm-empty">No contributors found.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Contributor</th>
                    <th>Email</th>
                    <th>Score</th>
                    <th>Problems Solved</th>
                    <th>Acceptance</th>
                    <th className="adm-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => {
                    const name =
                      [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username;
                    return (
                      <tr key={user.id}>
                        <td>
                          <div
                            className="adm-user-cell"
                            style={{ cursor: 'pointer' }}
                            onClick={() => navigate(`/profile?userId=${user.id}`)}
                          >
                            {user.avatar ? (
                              <img src={user.avatar} alt="" className="adm-table-avatar" />
                            ) : (
                              <span
                                className="adm-table-avatar adm-avatar--initial"
                                aria-hidden="true"
                              >
                                {(user.username || '?').charAt(0).toUpperCase()}
                              </span>
                            )}
                            <div>
                              <div className="adm-cell-primary">{name}</div>
                              <div className="adm-cell-sub">@{user.username}</div>
                            </div>
                          </div>
                        </td>
                        <td>{user.email || '—'}</td>
                        <td className="adm-mono adm-strong">{user.stats?.score ?? 0} pts</td>
                        <td className="adm-mono">{user.stats?.problemsSolved ?? 0}</td>
                        <td className="adm-mono">
                          {(user.stats?.acceptanceRate ?? 0).toFixed(1)}%
                        </td>
                        <td className="adm-td-right">
                          <button
                            className="adm-btn adm-btn--sm adm-btn--bad"
                            onClick={() => handleRevokeContributor(user.id)}
                          >
                            Revoke Status
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  };

  const current = TABS.find((t) => t.key === activeTab)!;

  return (
    <div className={`adm-shell ${embedded ? 'adm-shell--embedded' : ''}`}>
      <div className={`adm ${embedded ? 'adm--embedded' : ''}`}>
        <aside className="adm-rail">
          <div className="adm-brand">
            <span className="adm-brand-mark">LM</span>
            <span>ADMIN CONTROL</span>
          </div>
          <nav className="adm-nav" aria-label="Admin sections">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={activeTab === t.key ? 'is-on' : ''}
                aria-current={activeTab === t.key ? 'page' : undefined}
                onClick={() => openTab(t.key)}
              >
                <i className={`fas ${t.icon}`} aria-hidden="true" />
                <span>{t.label}</span>
                {t.key === 'applications' && pendingApps.length > 0 && (
                  <em className="adm-count">{pendingApps.length}</em>
                )}
                {t.key === 'problems' && pendingProblems.length > 0 && (
                  <em className="adm-count">{pendingProblems.length}</em>
                )}
              </button>
            ))}
          </nav>
          {!embedded && (
            <Link to="/dashboard" className="adm-back">
              <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Dashboard
            </Link>
          )}
        </aside>

        <main className="adm-main">
          <header className="adm-top">
            <div>
              <p className="adm-eyebrow">System Governance</p>
              <h1>{current.label}</h1>
            </div>
            <button
              className="adm-btn adm-btn--ghost"
              onClick={loadData}
              disabled={loading}
              aria-label="Refresh admin data"
            >
              <i className={`fas fa-rotate ${loading ? 'fa-spin' : ''}`} aria-hidden="true" />{' '}
              Refresh
            </button>
          </header>

          {message && (
            <div className={`adm-msg adm-msg--${message.type}`} role="status">
              <i
                className={`fas ${
                  message.type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'
                }`}
                aria-hidden="true"
              />
              <span>{message.text}</span>
            </div>
          )}

          {loading ? (
            <div className="adm-loading" role="status">
              <span />
              Loading Telemetry…
            </div>
          ) : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'applications' && renderApplications()}
              {activeTab === 'problems' && renderProblems()}
              {activeTab === 'contributors' && renderContributors()}
            </>
          )}
        </main>

        {viewModal && (
          <div className="adm-modal-backdrop" onClick={() => setViewModal(null)}>
            <div
              className="adm-panel adm-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Details"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="adm-item-head">
                <h2>
                  {viewModal.type === 'application'
                    ? 'Contributor Application'
                    : viewModal.data.title}
                </h2>
                <button
                  className="adm-btn adm-btn--icon"
                  aria-label="Close"
                  onClick={() => setViewModal(null)}
                >
                  <i className="fas fa-xmark" aria-hidden="true" />
                </button>
              </header>
              {viewModal.type === 'application' ? (
                <dl className="adm-fields">
                  <dt>Applicant</dt>
                  <dd>
                    {viewModal.data.fullName
                      ? `${viewModal.data.fullName} (@${viewModal.data.username})`
                      : `@${viewModal.data.username}`}
                  </dd>
                  <dt>Status</dt>
                  <dd>{statusBadge(viewModal.data.status)}</dd>
                  <dt>Submitted</dt>
                  <dd>{new Date(viewModal.data.createdAt).toLocaleString()}</dd>
                  <dt>Motivation</dt>
                  <dd className="adm-pre">{viewModal.data.motivation}</dd>
                  {viewModal.data.experience && (
                    <>
                      <dt>Experience</dt>
                      <dd className="adm-pre">{viewModal.data.experience}</dd>
                    </>
                  )}
                  {viewModal.data.githubProfile && (
                    <>
                      <dt>GitHub</dt>
                      <dd>
                        <a
                          href={viewModal.data.githubProfile}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {viewModal.data.githubProfile}
                        </a>
                      </dd>
                    </>
                  )}
                  {viewModal.data.portfolioUrl && (
                    <>
                      <dt>Portfolio</dt>
                      <dd>
                        <a href={viewModal.data.portfolioUrl} target="_blank" rel="noreferrer">
                          {viewModal.data.portfolioUrl}
                        </a>
                      </dd>
                    </>
                  )}
                  {viewModal.data.adminNotes && (
                    <>
                      <dt>Admin Notes</dt>
                      <dd className="adm-pre">{viewModal.data.adminNotes}</dd>
                    </>
                  )}
                </dl>
              ) : (
                <dl className="adm-fields">
                  <dt>Author</dt>
                  <dd>
                    {viewModal.data.creatorFullName
                      ? `${viewModal.data.creatorFullName} (@${viewModal.data.creatorUsername})`
                      : `@${viewModal.data.creatorUsername}`}
                  </dd>
                  <dt>Status</dt>
                  <dd>{statusBadge(viewModal.data.status)}</dd>
                  <dt>Difficulty</dt>
                  <dd>{difficultyBadge(viewModal.data.difficulty)}</dd>
                  <dt>Slug</dt>
                  <dd className="adm-mono">/{viewModal.data.slug}</dd>
                  <dt>Description</dt>
                  <dd className="adm-pre">{viewModal.data.description}</dd>
                  {viewModal.data.rejectionReason && (
                    <>
                      <dt>Rejection Reason</dt>
                      <dd className="adm-pre">{viewModal.data.rejectionReason}</dd>
                    </>
                  )}
                </dl>
              )}
            </div>
          </div>
        )}
      </div>
      {!embedded && <Footer />}
    </div>
  );
};

export default AdminDashboard;
