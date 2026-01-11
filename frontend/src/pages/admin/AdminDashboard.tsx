import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileService } from '../../services/profileService';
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
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'applications' | 'problems'>('applications');
  const [applications, setApplications] = useState<Application[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [sortBy, setSortBy] = useState<'status' | 'date'>('status');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [viewModal, setViewModal] = useState<{ type: 'application' | 'problem'; data: any } | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [appsData, problemsData] = await Promise.all([
        profileService.getAdminApplications(),
        profileService.getAdminProblems()
      ]);
      setApplications(appsData);
      setProblems(problemsData);
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to load data',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      if (activeTab === 'applications') {
        const data = await profileService.getAdminApplications();
        setApplications(data);
      } else {
        const data = await profileService.getAdminProblems();
        setProblems(data);
      }
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to load data',
        type: 'error'
      });
    }
  };

  const handleApproveApplication = async (id: number) => {
    try {
      await profileService.approveApplication(id, actionNotes);
      setMessage({ text: 'Application approved successfully', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadAllData();
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to approve application',
        type: 'error'
      });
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
      loadAllData();
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to reject application',
        type: 'error'
      });
    }
  };

  const handleApproveProblem = async (id: number) => {
    try {
      await profileService.approveProblem(id, actionNotes);
      setMessage({ text: 'Problem approved successfully', type: 'success' });
      setSelectedItem(null);
      setActionNotes('');
      loadAllData();
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to approve problem',
        type: 'error'
      });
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
      loadAllData();
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to reject problem',
        type: 'error'
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      PENDING: '#f59e0b',
      APPROVED: '#10b981',
      REJECTED: '#ef4444'
    };
    return (
      <span className="status-badge" style={{ color: colors[status as keyof typeof colors] || '#6b7280' }}>
        {status}
      </span>
    );
  };

  const sortAndFilterApplications = () => {
    let filtered = applications;
    
    if (filterStatus !== 'ALL') {
      filtered = applications.filter(app => app.status === filterStatus);
    }

    return filtered.sort((a, b) => {
      if (sortBy === 'status') {
        const statusOrder = { PENDING: 0, APPROVED: 1, REJECTED: 2 };
        const statusDiff = statusOrder[a.status] - statusOrder[b.status];
        if (statusDiff !== 0) return statusDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  };

  const sortAndFilterProblems = () => {
    let filtered = problems;
    
    if (filterStatus !== 'ALL') {
      filtered = problems.filter(prob => prob.status === filterStatus);
    }

    return filtered.sort((a, b) => {
      if (sortBy === 'status') {
        const statusOrder = { PENDING: 0, APPROVED: 1, REJECTED: 2 };
        const statusDiff = statusOrder[a.status] - statusOrder[b.status];
        if (statusDiff !== 0) return statusDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  };

  if (loading) {
    return <div className="admin-dashboard">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Review and manage contributor applications and problem submissions</p>
      </div>

      {message && (
        <div className={`message-box message-${message.type}`}>
          {message.text}
        </div>
      )}

      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.type === 'application' ? 'Application Details' : 'Problem Details'}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            <div className="modal-body">
              {viewModal.type === 'application' ? (
                <>
                  <div className="modal-field">
                    <label>Application ID:</label>
                    <p>#{viewModal.data.id}</p>
                  </div>
                  <div className="modal-field">
                    <label>Applicant:</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button 
                        className="profile-icon-btn"
                        onClick={() => {
                          window.open(`/profile?userId=${viewModal.data.userId}`, '_blank');
                        }}
                        title={`View ${viewModal.data.fullName || viewModal.data.username}'s profile`}
                      >
                        <img 
                          src={viewModal.data.profilePictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${viewModal.data.username || viewModal.data.userId}`}
                          alt={`${viewModal.data.fullName || viewModal.data.username}'s avatar`}
                          className="profile-icon-img"
                        />
                      </button>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600 }}>{viewModal.data.fullName || viewModal.data.username || `User #${viewModal.data.userId}`}</p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>@{viewModal.data.username}</p>
                      </div>
                    </div>
                  </div>
                  <div className="modal-field">
                    <label>Status:</label>
                    {getStatusBadge(viewModal.data.status)}
                  </div>
                  <div className="modal-field">
                    <label>Motivation:</label>
                    <p className="modal-text">{viewModal.data.motivation}</p>
                  </div>
                  {viewModal.data.experience && (
                    <div className="modal-field">
                      <label>Experience:</label>
                      <p className="modal-text">{viewModal.data.experience}</p>
                    </div>
                  )}
                  {viewModal.data.adminNotes && (
                    <div className="modal-field">
                      <label>Admin Notes:</label>
                      <p className="modal-text">{viewModal.data.adminNotes}</p>
                    </div>
                  )}
                  <div className="modal-field">
                    <label>Submitted:</label>
                    <p>{new Date(viewModal.data.createdAt).toLocaleString()}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="modal-field">
                    <label>Problem ID:</label>
                    <p>#{viewModal.data.problemId}</p>
                  </div>
                  <div className="modal-field">
                    <label>Title:</label>
                    <p className="modal-title">{viewModal.data.title}</p>
                  </div>
                  <div className="modal-field">
                    <label>Slug:</label>
                    <p>{viewModal.data.slug}</p>
                  </div>
                  <div className="modal-field">
                    <label>Difficulty:</label>
                    <span className={`difficulty-badge difficulty-${viewModal.data.difficulty.toLowerCase()}`}>
                      {viewModal.data.difficulty}
                    </span>
                  </div>
                  <div className="modal-field">
                    <label>Status:</label>
                    {getStatusBadge(viewModal.data.status)}
                  </div>
                  <div className="modal-field">
                    <label>Creator:</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button 
                        className="profile-icon-btn"
                        onClick={() => {
                          window.open(`/profile?userId=${viewModal.data.createdBy}`, '_blank');
                        }}
                        title={`View ${viewModal.data.creatorFullName || viewModal.data.creatorUsername}'s profile`}
                      >
                        <img 
                          src={viewModal.data.creatorProfilePictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${viewModal.data.creatorUsername || viewModal.data.createdBy}`}
                          alt={`${viewModal.data.creatorFullName || viewModal.data.creatorUsername}'s avatar`}
                          className="profile-icon-img"
                        />
                      </button>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600 }}>{viewModal.data.creatorFullName || viewModal.data.creatorUsername || `User #${viewModal.data.createdBy}`}</p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>@{viewModal.data.creatorUsername || `user${viewModal.data.createdBy}`}</p>
                      </div>
                    </div>
                  </div>
                  <div className="modal-field">
                    <label>Description:</label>
                    <div className="modal-text modal-description">{viewModal.data.description}</div>
                  </div>
                  {viewModal.data.rejectionReason && (
                    <div className="modal-field">
                      <label>Rejection Reason:</label>
                      <p className="modal-text">{viewModal.data.rejectionReason}</p>
                    </div>
                  )}
                  <div className="modal-field">
                    <label>Submitted:</label>
                    <p>{new Date(viewModal.data.createdAt).toLocaleString()}</p>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              {viewModal.data.status === 'PENDING' && (
                <>
                  <button 
                    className="btn-approve"
                    onClick={() => {
                      setSelectedItem(viewModal.type === 'application' ? viewModal.data.id : viewModal.data.problemId);
                      setViewModal(null);
                    }}
                  >
                    Review & Approve/Reject
                  </button>
                </>
              )}
              <button className="btn-cancel" onClick={() => setViewModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <div className="tab-navigation">
        <button
          className={activeTab === 'applications' ? 'tab-active' : ''}
          onClick={() => setActiveTab('applications')}
        >
          Applications ({applications.filter(a => a.status === 'PENDING').length} pending)
        </button>
        <button
          className={activeTab === 'problems' ? 'tab-active' : ''}
          onClick={() => setActiveTab('problems')}
        >
          Problems ({problems.filter(p => p.status === 'PENDING').length} pending)
        </button>
      </div>

      <div className="admin-content">
        <div className="filters-bar">
          <div className="filter-group">
            <label>Filter:</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)}>
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
              <option value="status">Status</option>
              <option value="date">Date</option>
            </select>
          </div>
        </div>

        {activeTab === 'applications' ? (
          <div className="applications-list">
            {sortAndFilterApplications().length === 0 ? (
              <div className="empty-state">No applications found</div>
            ) : (
              sortAndFilterApplications().map((app) => (
                <div key={app.id} className="admin-card">
                  <div className="card-header">
                    <div>
                      <h3>{app.fullName || app.username || `User #${app.userId}`}</h3>
                      <p className="text-muted">@{app.username || `user${app.userId}`}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <button 
                        className="profile-icon-btn"
                        onClick={() => window.open(`/profile?userId=${app.userId}`, '_blank')}
                        title={`View ${app.fullName || app.username}'s profile`}
                      >
                        <img 
                          src={app.profilePictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${app.username || app.userId}`}
                          alt={`${app.fullName || app.username}'s avatar`}
                          className="profile-icon-img"
                        />
                      </button>
                      {getStatusBadge(app.status)}
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="field">
                      <label>Motivation:</label>
                      <p>{app.motivation}</p>
                    </div>
                    {app.experience && (
                      <div className="field">
                        <label>Experience:</label>
                        <p>{app.experience}</p>
                      </div>
                    )}
                    {app.adminNotes && (
                      <div className="field">
                        <label>Admin Notes:</label>
                        <p>{app.adminNotes}</p>
                      </div>
                    )}
                    <p className="date">Submitted: {new Date(app.createdAt).toLocaleString()}</p>
                  </div>
                  {app.status === 'PENDING' && (
                    <div className="card-actions">
                      {selectedItem === app.id ? (
                        <div className="action-form">
                          <textarea
                            value={actionNotes}
                            onChange={(e) => setActionNotes(e.target.value)}
                            placeholder="Optional notes (required for rejection)..."
                            rows={3}
                          />
                          <div className="action-buttons">
                            <button
                              className="btn-approve"
                              onClick={() => handleApproveApplication(app.id)}
                            >
                              Confirm Approval
                            </button>
                            <button
                              className="btn-reject"
                              onClick={() => handleRejectApplication(app.id)}
                            >
                              Confirm Rejection
                            </button>
                            <button
                              className="btn-cancel"
                              onClick={() => {
                                setSelectedItem(null);
                                setActionNotes('');
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="action-buttons">
                          <button
                            className="btn-view"
                            onClick={() => setViewModal({ type: 'application', data: app })}
                          >
                            View Full Details
                          </button>
                          <button
                            className="btn-approve"
                            onClick={() => setSelectedItem(app.id)}
                          >
                            Review
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="problems-list">
            {sortAndFilterProblems().length === 0 ? (
              <div className="empty-state">No problems found</div>
            ) : (
              sortAndFilterProblems().map((problem) => (
                <div key={problem.problemId} className="admin-card">
                  <div className="card-header">
                    <div>
                      <h3>{problem.title}</h3>
                      <p className="text-muted">
                        {problem.slug} • by {problem.creatorFullName || problem.creatorUsername || `User #${problem.createdBy}`}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <button 
                        className="profile-icon-btn"
                        onClick={() => window.open(`/profile?userId=${problem.createdBy}`, '_blank')}
                        title={`View ${problem.creatorFullName || problem.creatorUsername}'s profile`}
                      >
                        <img 
                          src={problem.creatorProfilePictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${problem.creatorUsername || problem.createdBy}`}
                          alt={`${problem.creatorFullName || problem.creatorUsername}'s avatar`}
                          className="profile-icon-img"
                        />
                      </button>
                      <span className={`difficulty-badge difficulty-${problem.difficulty.toLowerCase()}`}>
                        {problem.difficulty}
                      </span>
                      {getStatusBadge(problem.status)}
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="field">
                      <label>Description:</label>
                      <p>{problem.description.substring(0, 200)}...</p>
                    </div>
                    {problem.rejectionReason && (
                      <div className="field">
                        <label>Rejection Reason:</label>
                        <p>{problem.rejectionReason}</p>
                      </div>
                    )}
                    <p className="date">Submitted: {new Date(problem.createdAt).toLocaleString()}</p>
                  </div>
                  {problem.status === 'PENDING' && (
                    <div className="card-actions">
                      {selectedItem === problem.problemId ? (
                        <div className="action-form">
                          <textarea
                            value={actionNotes}
                            onChange={(e) => setActionNotes(e.target.value)}
                            placeholder="Optional notes (required for rejection)..."
                            rows={3}
                          />
                          <div className="action-buttons">
                            <button
                              className="btn-approve"
                              onClick={() => handleApproveProblem(problem.problemId)}
                            >
                              Confirm Approval
                            </button>
                            <button
                              className="btn-reject"
                              onClick={() => handleRejectProblem(problem.problemId)}
                            >
                              Confirm Rejection
                            </button>
                            <button
                              className="btn-cancel"
                              onClick={() => {
                                setSelectedItem(null);
                                setActionNotes('');
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="action-buttons">
                          <button
                            className="btn-view"
                            onClick={() => setViewModal({ type: 'problem', data: problem })}
                          >
                            View Full Details
                          </button>
                          <button
                            className="btn-approve"
                            onClick={() => setSelectedItem(problem.problemId)}
                          >
                            Review
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
