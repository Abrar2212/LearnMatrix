import React, { useEffect, useState } from 'react';
import { profileService, UserProfile } from '../../services/profileService';
import './AdminDashboard.css';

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

const AdminDashboard: React.FC = () => {
  // const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'applications' | 'problems' | 'contributors'>('overview');
  const [applications, setApplications] = useState<Application[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [contributors, setContributors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Selection / Modal state
  const [selectedItem, setSelectedItem] = useState<any>(null); // For inline actions
  const [actionNotes, setActionNotes] = useState('');
  const [viewModal, setViewModal] = useState<{ type: 'application' | 'problem'; data: any } | null>(null);

  // Filters
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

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
  const getStatusBadge = (status: string) => {
    const colors = { PENDING: '#f59e0b', APPROVED: '#10b981', REJECTED: '#ef4444' };
    return <span className="status-badge" style={{ color: colors[status as keyof typeof colors] || '#6b7280' }}>{status}</span>;
  };

  // --- Rendering ---

  const renderSidebar = () => (
    <div className="admin-sidebar">
      <div className="sidebar-menu">
        <button className={`sidebar-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          <i className="fas fa-chart-pie"></i> Overview
        </button>
        <button className={`sidebar-item ${activeTab === 'applications' ? 'active' : ''}`} onClick={() => setActiveTab('applications')}>
          <i className="fas fa-file-contract"></i> Applications
          {applications.filter(a => a.status === 'PENDING').length > 0 && (
            <span style={{ marginLeft: 'auto', background: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' }}>
              {applications.filter(a => a.status === 'PENDING').length}
            </span>
          )}
        </button>
        <button className={`sidebar-item ${activeTab === 'problems' ? 'active' : ''}`} onClick={() => { setActiveTab('problems'); setFilterStatus('ALL'); }}>
          <i className="fas fa-code"></i> Problem List
        </button>
        <button className={`sidebar-item ${activeTab === 'contributors' ? 'active' : ''}`} onClick={() => setActiveTab('contributors')}>
          <i className="fas fa-users"></i> Contributors
        </button>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="overview-section">
      <h2>Welcome, Admin</h2>
      <div className="stats-grid" style={{ marginBottom: '32px' }}>
        <div className="stat-card">
          <div className="stat-value">{applications.filter(a => a.status === 'PENDING').length}</div>
          <div className="stat-label">Pending Applications</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{problems.filter(p => p.status === 'PENDING').length}</div>
          <div className="stat-label">Pending Problems</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{contributors.length}</div>
          <div className="stat-label">Active Contributors</div>
        </div>
      </div>

      <div className="recent-section">
        <h3>Pending Items</h3>
        {applications.filter(a => a.status === 'PENDING').length === 0 && problems.filter(p => p.status === 'PENDING').length === 0 ? (
          <p className="text-muted">No pending items to review.</p>
        ) : (
          <div style={{ gap: '20px', display: 'flex', flexDirection: 'column' }}>
            {applications.filter(a => a.status === 'PENDING').slice(0, 3).map(app => (
              <div key={app.id} className="admin-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div><strong>Application</strong> from {app.username}</div>
                  <button className="btn-view" onClick={() => { setActiveTab('applications'); setFilterStatus('PENDING'); }}>Review</button>
                </div>
              </div>
            ))}
            {problems.filter(p => p.status === 'PENDING').slice(0, 3).map(prob => (
              <div key={prob.problemId} className="admin-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div><strong>Problem</strong> {prob.title}</div>
                  <button className="btn-view" onClick={() => { setActiveTab('problems'); setFilterStatus('PENDING'); }}>Review</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderApplications = () => {
    let filtered = applications;
    if (filterStatus !== 'ALL') {
      filtered = applications.filter(app => app.status === filterStatus);
    }

    return (
      <div className="applications-view">
        <div className="filters-bar">
          <div className="filter-group">
            <label>Filter Status:</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)}>
              <option value="ALL">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? <div className="empty-state">No applications found.</div> : (
          filtered.map(app => (
            <div key={app.id} className="admin-card">
              <div className="card-header">
                <div>
                  <h3>{app.fullName || app.username}</h3>
                  <p className="text-muted">@{app.username}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {getStatusBadge(app.status)}
                  <button className="btn-view" onClick={() => setViewModal({ type: 'application', data: app })}>View Details</button>
                </div>
              </div>
              <div className="card-body">
                <div className="field"><label>Motivation:</label><p>{app.motivation}</p></div>
                <div className="field"><p className="date">Submitted: {new Date(app.createdAt).toLocaleString()}</p></div>
              </div>
              {app.status === 'PENDING' && (
                <div className="card-actions">
                  {selectedItem === app.id ? (
                    <div className="action-form">
                      <textarea value={actionNotes} onChange={e => setActionNotes(e.target.value)} placeholder="Notes..." />
                      <div className="action-buttons">
                        <button className="btn-approve" onClick={() => handleApproveApplication(app.id)}>Confirm Approve</button>
                        <button className="btn-reject" onClick={() => handleRejectApplication(app.id)}>Confirm Reject</button>
                        <button className="btn-cancel" onClick={() => setSelectedItem(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="action-buttons">
                      <button className="btn-approve" onClick={() => setSelectedItem(app.id)}>Review</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  };

  const renderProblems = () => {
    let filtered = problems;
    if (filterStatus !== 'ALL') {
      filtered = problems.filter(p => p.status === filterStatus);
    }

    return (
      <div className="problems-view">
        <div className="filters-bar">
          <div className="filter-group">
            <label>Filter Status:</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)}>
              <option value="ALL">All Problems</option>
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? <div className="empty-state">No problems found.</div> : (
          filtered.map(prob => (
            <div key={prob.problemId} className="admin-card">
              <div className="card-header">
                <div>
                  <h3>{prob.title} <span className={`difficulty-badge difficulty-${prob.difficulty.toLowerCase()}`}>{prob.difficulty}</span></h3>
                  <p className="text-muted">Slug: {prob.slug} • By: {prob.creatorUsername}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {getStatusBadge(prob.status)}
                  <button className="btn-view" onClick={() => setViewModal({ type: 'problem', data: prob })}>View</button>
                  <button className="btn-delete" onClick={() => handleDeleteProblem(prob.problemId)}>
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
              <div className="card-body">
                <p className="text-muted">{prob.description.substring(0, 150)}...</p>
                <p className="date">Created: {new Date(prob.createdAt).toLocaleDateString()}</p>
              </div>

              {prob.status === 'PENDING' && (
                <div className="card-actions">
                  {selectedItem === prob.problemId ? (
                    <div className="action-form">
                      <textarea value={actionNotes} onChange={e => setActionNotes(e.target.value)} placeholder="Notes..." />
                      <div className="action-buttons">
                        <button className="btn-approve" onClick={() => handleApproveProblem(prob.problemId)}>Approve</button>
                        <button className="btn-reject" onClick={() => handleRejectProblem(prob.problemId)}>Reject</button>
                        <button className="btn-cancel" onClick={() => setSelectedItem(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="action-buttons">
                      <button className="btn-approve" onClick={() => setSelectedItem(prob.problemId)}>Review</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  };

  const renderContributors = () => (
    <div className="contributors-view">
      <div className="filters-bar">
        <h3>Active Contributors ({contributors.length})</h3>
      </div>

      <div className="contributor-list">
        {contributors.map(user => (
          <div key={user.id} className="contributor-card">
            <img src={user.avatar} alt={user.username} className="contributor-avatar" />
            <div className="contributor-name">{user.firstName} {user.lastName}</div>
            <div className="contributor-username">@{user.username}</div>

            <div className="contributor-stats">
              <div className="stat-item">
                <div className="stat-value">{user.stats?.problemsSolved || 0}</div>
                <div className="stat-label">Solved</div>
              </div>
              {/* Could add 'Problems Created' if available in stats */}
            </div>

            <button className="btn-revoke" onClick={() => handleRevokeContributor(user.id)}>
              Revoke Status
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard-container">
      <div className="admin-body">
        {renderSidebar()}

        <div className="admin-main-content">
          <div className="admin-header">
            <h1>Admin Dashboard</h1>
            <p>Manage applications, problems, and contributors.</p>
          </div>

          {message && (
            <div className={`message-box message-${message.type}`}>
              {message.text}
            </div>
          )}

          {loading ? <div className="loading-spinner">Loading...</div> : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'applications' && renderApplications()}
              {activeTab === 'problems' && renderProblems()}
              {activeTab === 'contributors' && renderContributors()}
            </>
          )}
        </div>
      </div>

      {/* Reused Modal Logic */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.type === 'application' ? 'Application Details' : 'Problem Details'}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            <div className="modal-body">
              {/* Simplified Modal Content for brevity - can expand fields identically to before */}
              <div className="modal-field">
                <label>ID</label> <p>#{viewModal.type === 'application' ? viewModal.data.id : viewModal.data.problemId}</p>
              </div>
              <div className="modal-field">
                <label>Content</label>
                <div className="modal-text">
                  {viewModal.type === 'application' ? viewModal.data.motivation : viewModal.data.description}
                </div>
              </div>
              {/* Add more fields as needed */}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
