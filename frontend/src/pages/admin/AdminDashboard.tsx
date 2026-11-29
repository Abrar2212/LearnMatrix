import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { profileService, UserProfile } from '../../services/profileService';
import { ProblemMix, ReviewOutcomes, WeeklyIntake } from './AdminCharts';
// shortcut: the old stylesheet is still imported only because other pages rely on its global classes
// (field, card-actions, filter-group); move those rules to their pages, then drop this import.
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

interface Problem {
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

type Tab = 'overview' | 'applications' | 'problems' | 'contributors';
type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'overview', label: 'Overview', icon: 'fa-chart-line' },
  { key: 'applications', label: 'Applications', icon: 'fa-file-signature' },
  { key: 'problems', label: 'Problems', icon: 'fa-code' },
  { key: 'contributors', label: 'Contributors', icon: 'fa-users' },
];

const STATUS_ICON = { PENDING: 'fa-hourglass-half', APPROVED: 'fa-check', REJECTED: 'fa-xmark' };

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [applications, setApplications] = useState<Application[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [contributors, setContributors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Selection / Modal state
  const [selectedItem, setSelectedItem] = useState<number | null>(null); // For inline actions
  const [actionNotes, setActionNotes] = useState('');
  const [viewModal, setViewModal] = useState<{ type: 'application'; data: Application } | { type: 'problem'; data: Problem } | null>(null);

  // Filters
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('ALL');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    setMessage(null);
    try {
      if (activeTab === 'overview' || activeTab === 'applications') {
        const data = await profileService.getAdminApplications();
        setApplications(data);
      }

      if (activeTab === 'overview' || activeTab === 'problems') {
        const data = await profileService.getAdminProblems();
        setProblems(data);
      }

      if (activeTab === 'contributors' || activeTab === 'overview') {
        const data = await profileService.getContributors();
        setContributors(data);
      }

    } catch (error: any) {
      console.error(error);
      setMessage({
        text: error.response?.data?.message || 'Failed to load data',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // --- Actions ---

  const handleApproveApplication = async (id: number) => {
    try {
      await profileService.approveApplication(id, actionNotes);
      setMessage({ text: 'Application approved successfully', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch (error: any) {
      setMessage({ text: 'Failed to approve application', type: 'error' });
    }
  };

  const handleRejectApplication = async (id: number) => {
    if (!actionNotes.trim()) {
      setMessage({ text: 'Please provide a reason for rejection', type: 'error' });
      return;
    }
    try {
      await profileService.rejectApplication(id, actionNotes);
      setMessage({ text: 'Application rejected', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch (error: any) {
      setMessage({ text: 'Failed to reject application', type: 'error' });
    }
  };

  const handleApproveProblem = async (id: number) => {
    try {
      await profileService.approveProblem(id, actionNotes);
      setMessage({ text: 'Problem approved successfully', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch (error: any) {
      setMessage({ text: 'Failed to approve problem', type: 'error' });
    }
  };

  const handleRejectProblem = async (id: number) => {
    if (!actionNotes.trim()) {
      setMessage({ text: 'Please provide a reason for rejection', type: 'error' });
      return;
    }
    try {
      await profileService.rejectProblem(id, actionNotes);
      setMessage({ text: 'Problem rejected', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadData();
    } catch (error: any) {
      setMessage({ text: 'Failed to reject problem', type: 'error' });
    }
  };

  const handleDeleteProblem = async (id: number) => {
    if (!window.confirm("Are you sure you want to PERMANENTLY delete this problem?")) return;
    try {
      await profileService.deleteProblem(id);
      setMessage({ text: 'Problem deleted successfully', type: 'success' });
      loadData();
    } catch (error: any) {
      setMessage({ text: 'Failed to delete problem', type: 'error' });
    }
  };

  const handleRevokeContributor = async (id: string) => {
    if (!window.confirm("Are you sure you want to revoke contributor status from this user?")) return;
    try {
      await profileService.revokeContributor(id);
      setMessage({ text: 'Contributor status revoked', type: 'success' });
      loadData(); // Reload list
    } catch (error: any) {
      setMessage({ text: 'Failed to revoke contributor status', type: 'error' });
    }
  };

  // --- Helpers ---
  const pendingApps = applications.filter(a => a.status === 'PENDING');
  const pendingProblems = problems.filter(p => p.status === 'PENDING');

  const statusBadge = (status: Application['status']) => (
    <span className={`adm-badge adm-status-text-${status.toLowerCase()}`}>
      <i className={`fas ${STATUS_ICON[status]}`} aria-hidden="true" />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );

  const openTab = (tab: Tab, filter: StatusFilter = 'ALL') => {
    setActiveTab(tab);
    setFilterStatus(filter);
    setSelectedItem(null);
  };

  const reviewForm = (onApprove: () => void, onReject: () => void) => (
    <div className="adm-review">
      <textarea value={actionNotes} onChange={e => setActionNotes(e.target.value)} placeholder="Notes (required to reject)…" aria-label="Review notes" />
      <div className="adm-actions">
        <button className="adm-btn adm-btn--good" onClick={onApprove}><i className="fas fa-check" /> Approve</button>
        <button className="adm-btn adm-btn--bad" onClick={onReject}><i className="fas fa-xmark" /> Reject</button>
        <button className="adm-btn adm-btn--ghost" onClick={() => setSelectedItem(null)}>Cancel</button>
      </div>
    </div>
  );

  const filterBar = (
    <div className="adm-filter" role="group" aria-label="Filter by status">
      {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as StatusFilter[]).map(s => (
        <button key={s} className={filterStatus === s ? 'is-on' : ''} aria-pressed={filterStatus === s} onClick={() => setFilterStatus(s)}>
          {s.charAt(0) + s.slice(1).toLowerCase()}
        </button>
      ))}
    </div>
  );

  // --- Rendering ---

  const renderOverview = () => (
    <>
      <div className="adm-kpis">
        <section className="adm-panel adm-hero">
          <p className="adm-eyebrow">Awaiting review</p>
          <div className="adm-hero-value">{pendingApps.length + pendingProblems.length}</div>
          <p className="adm-hero-sub">{pendingProblems.length} problems · {pendingApps.length} applications</p>
        </section>
        {[
          { label: 'Problems', value: problems.length, icon: 'fa-code' },
          { label: 'Approved problems', value: problems.filter(p => p.status === 'APPROVED').length, icon: 'fa-circle-check' },
          { label: 'Applications', value: applications.length, icon: 'fa-file-signature' },
          { label: 'Contributors', value: contributors.length, icon: 'fa-users' },
        ].map(t => (
          <section key={t.label} className="adm-panel adm-tile">
            <i className={`fas ${t.icon}`} aria-hidden="true" />
            <div className="adm-tile-value">{t.value}</div>
            <div className="adm-tile-label">{t.label}</div>
          </section>
        ))}
      </div>

      <div className="adm-grid">
        <WeeklyIntake problems={problems} applications={applications} />
        <ReviewOutcomes problems={problems} applications={applications} />
        <ProblemMix problems={problems} />
        <section className="adm-panel adm-queue adm-span-2">
          <p className="adm-eyebrow">Queue</p>
          <h2 className="adm-chart-title">Pending items</h2>
          {pendingApps.length === 0 && pendingProblems.length === 0 ? (
            <p className="adm-empty">All clear. Nothing waiting for review.</p>
          ) : (
            <ul>
              {pendingApps.slice(0, 4).map(app => (
                <li key={`a${app.id}`}>
                  <i className="fas fa-file-signature" aria-hidden="true" />
                  <span><strong>Application</strong> from @{app.username}</span>
                  <button className="adm-btn adm-btn--ghost" onClick={() => openTab('applications', 'PENDING')}>Review</button>
                </li>
              ))}
              {pendingProblems.slice(0, 4).map(prob => (
                <li key={`p${prob.problemId}`}>
                  <i className="fas fa-code" aria-hidden="true" />
                  <span><strong>Problem</strong> {prob.title}</span>
                  <button className="adm-btn adm-btn--ghost" onClick={() => openTab('problems', 'PENDING')}>Review</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );

  const renderApplications = () => {
    const filtered = filterStatus === 'ALL' ? applications : applications.filter(app => app.status === filterStatus);
    return (
      <>
        {filterBar}
        {filtered.length === 0 ? <p className="adm-empty">No applications found.</p> : (
          <div className="adm-list">
            {filtered.map(app => (
              <article key={app.id} className="adm-panel adm-item">
                <header className="adm-item-head">
                  <div>
                    <h3>{app.fullName || app.username}</h3>
                    <p className="adm-muted">@{app.username} · {new Date(app.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="adm-item-tools">
                    {statusBadge(app.status)}
                    <button className="adm-btn adm-btn--ghost" onClick={() => setViewModal({ type: 'application', data: app })}>Details</button>
                  </div>
                </header>
                <p className="adm-item-body">{app.motivation}</p>
                {app.status === 'PENDING' && (
                  selectedItem === app.id
                    ? reviewForm(() => handleApproveApplication(app.id), () => handleRejectApplication(app.id))
                    : <button className="adm-btn adm-btn--primary" onClick={() => setSelectedItem(app.id)}>Review</button>
                )}
              </article>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderProblems = () => {
    const filtered = filterStatus === 'ALL' ? problems : problems.filter(p => p.status === filterStatus);
    return (
      <>
        {filterBar}
        {filtered.length === 0 ? <p className="adm-empty">No problems found.</p> : (
          <div className="adm-list">
            {filtered.map(prob => (
              <article key={prob.problemId} className="adm-panel adm-item">
                <header className="adm-item-head">
                  <div>
                    <h3>{prob.title} <span className={`adm-diff adm-diff--${prob.difficulty.toLowerCase()}`}>{prob.difficulty}</span></h3>
                    <p className="adm-muted">/{prob.slug} · by @{prob.creatorUsername} · {new Date(prob.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="adm-item-tools">
                    {statusBadge(prob.status)}
                    <button className="adm-btn adm-btn--ghost" onClick={() => setViewModal({ type: 'problem', data: prob })}>View</button>
                    <button className="adm-btn adm-btn--icon" aria-label={`Delete ${prob.title}`} onClick={() => handleDeleteProblem(prob.problemId)}>
                      <i className="fas fa-trash" />
                    </button>
                  </div>
                </header>
                <p className="adm-item-body">{prob.description.length > 160 ? `${prob.description.substring(0, 160)}…` : prob.description}</p>
                {prob.status === 'PENDING' && (
                  selectedItem === prob.problemId
                    ? reviewForm(() => handleApproveProblem(prob.problemId), () => handleRejectProblem(prob.problemId))
                    : <button className="adm-btn adm-btn--primary" onClick={() => setSelectedItem(prob.problemId)}>Review</button>
                )}
              </article>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderContributors = () => (
    contributors.length === 0 ? <p className="adm-empty">No contributors yet.</p> : (
      <div className="adm-people">
        {contributors.map(user => (
          <article key={user.id} className="adm-panel adm-person">
            {user.avatar
              ? <img src={user.avatar} alt="" className="adm-avatar" />
              : <span className="adm-avatar adm-avatar--initial" aria-hidden="true">{(user.username || '?').charAt(0).toUpperCase()}</span>}
            <h3>{[user.firstName, user.lastName].filter(Boolean).join(' ') || user.username}</h3>
            <p className="adm-muted">@{user.username}</p>
            <div className="adm-person-stat"><strong>{user.stats?.problemsSolved || 0}</strong> solved</div>
            <button className="adm-btn adm-btn--bad" onClick={() => handleRevokeContributor(user.id)}>Revoke status</button>
          </article>
        ))}
      </div>
    )
  );

  const current = TABS.find(t => t.key === activeTab)!;

  return (
    <div className="adm">
      <aside className="adm-rail">
        <div className="adm-brand"><span className="adm-brand-mark">LM</span><span>Control</span></div>
        <nav className="adm-nav" aria-label="Admin sections">
          {TABS.map(t => (
            <button key={t.key} className={activeTab === t.key ? 'is-on' : ''} aria-current={activeTab === t.key ? 'page' : undefined} onClick={() => openTab(t.key)}>
              <i className={`fas ${t.icon}`} aria-hidden="true" />
              <span>{t.label}</span>
              {t.key === 'applications' && pendingApps.length > 0 && <em className="adm-count">{pendingApps.length}</em>}
              {t.key === 'problems' && pendingProblems.length > 0 && <em className="adm-count">{pendingProblems.length}</em>}
            </button>
          ))}
        </nav>
        <Link to="/dashboard" className="adm-back"><i className="fas fa-arrow-left" aria-hidden="true" /> Back to app</Link>
      </aside>

      <main className="adm-main">
        <header className="adm-top">
          <p className="adm-eyebrow">Admin console</p>
          <h1>{current.label}</h1>
        </header>

        {message && (
          <div className={`adm-msg adm-msg--${message.type}`} role="status">
            <i className={`fas ${message.type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'}`} aria-hidden="true" />
            {message.text}
          </div>
        )}

        {loading ? <div className="adm-loading" role="status"><span />Loading…</div> : (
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
          <div className="adm-panel adm-modal" role="dialog" aria-modal="true" aria-label="Details" onClick={(e) => e.stopPropagation()}>
            <header className="adm-item-head">
              <h2>{viewModal.type === 'application' ? 'Application' : viewModal.data.title}</h2>
              <button className="adm-btn adm-btn--icon" aria-label="Close" onClick={() => setViewModal(null)}><i className="fas fa-xmark" /></button>
            </header>
            {viewModal.type === 'application' ? (
              <dl className="adm-fields">
                <dt>Applicant</dt><dd>{viewModal.data.fullName ? `${viewModal.data.fullName} (@${viewModal.data.username})` : `@${viewModal.data.username}`}</dd>
                <dt>Status</dt><dd>{statusBadge(viewModal.data.status)}</dd>
                <dt>Submitted</dt><dd>{new Date(viewModal.data.createdAt).toLocaleString()}</dd>
                <dt>Motivation</dt><dd className="adm-pre">{viewModal.data.motivation}</dd>
                {viewModal.data.experience && <><dt>Experience</dt><dd className="adm-pre">{viewModal.data.experience}</dd></>}
                {viewModal.data.githubProfile && <><dt>GitHub</dt><dd><a href={viewModal.data.githubProfile} target="_blank" rel="noreferrer">{viewModal.data.githubProfile}</a></dd></>}
                {viewModal.data.portfolioUrl && <><dt>Portfolio</dt><dd><a href={viewModal.data.portfolioUrl} target="_blank" rel="noreferrer">{viewModal.data.portfolioUrl}</a></dd></>}
                {viewModal.data.adminNotes && <><dt>Admin notes</dt><dd className="adm-pre">{viewModal.data.adminNotes}</dd></>}
              </dl>
            ) : (
              <dl className="adm-fields">
                <dt>Author</dt><dd>{viewModal.data.creatorFullName ? `${viewModal.data.creatorFullName} (@${viewModal.data.creatorUsername})` : `@${viewModal.data.creatorUsername}`}</dd>
                <dt>Status</dt><dd>{statusBadge(viewModal.data.status)}</dd>
                <dt>Difficulty</dt><dd><span className={`adm-diff adm-diff--${viewModal.data.difficulty.toLowerCase()}`}>{viewModal.data.difficulty}</span></dd>
                <dt>Slug</dt><dd>/{viewModal.data.slug}</dd>
                <dt>Description</dt><dd className="adm-pre">{viewModal.data.description}</dd>
                {viewModal.data.rejectionReason && <><dt>Rejection reason</dt><dd className="adm-pre">{viewModal.data.rejectionReason}</dd></>}
              </dl>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
