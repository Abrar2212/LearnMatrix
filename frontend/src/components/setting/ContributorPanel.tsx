import React, { useEffect, useState } from 'react';
import { profileService, UserProfile } from '../../services/profileService';
import './ContributorPanel.css';

interface ContributorProblem {
  id?: number;
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  explanation?: string;
  hints?: string;
  tags: string[];
  testCases: TestCase[];
  solution: string;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt?: string;
}

interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

const ContributorPanel: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [myProblems, setMyProblems] = useState<ContributorProblem[]>([]);

  // Application form fields
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<any>(null);
  const [applicationData, setApplicationData] = useState({
    motivation: '',
    experience: ''
  });

  // Problem form fields
  const [formData, setFormData] = useState<ContributorProblem>({
    title: '',
    slug: '',
    difficulty: 'EASY',
    description: '',
    inputFormat: '',
    outputFormat: '',
    constraints: '',
    sampleInput: '',
    sampleOutput: '',
    explanation: '',
    hints: '',
    tags: [],
    testCases: [{ input: '', expectedOutput: '', isHidden: false }],
    solution: ''
  });

  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const user = await profileService.getCurrentUser();
      setProfile(user);
      if (user?.isContributor) {
        await loadMyProblems(user.id);
      } else {
        // Load application status for non-contributors
        await loadApplicationStatus(user.id);
      }
    } catch (err) {
      console.error('Failed loading profile', err);
    } finally {
      setLoading(false);
    }
  };

  const loadApplicationStatus = async (userId: string) => {
    try {
      const applications = await profileService.getContributorApplications(userId);
      if (applications && applications.length > 0) {
        // Get the most recent application
        setApplicationStatus(applications[0]);
      }
    } catch (err) {
      console.error('Failed loading application status', err);
    }
  };

  const loadMyProblems = async (userId: string) => {
    try {
      const problems = await profileService.getContributorProblems(userId);
      setMyProblems(problems);
    } catch (err) {
      console.error('Failed loading problems', err);
    }
  };

  const handleInputChange = (field: keyof ContributorProblem, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTagsChange = (value: string) => {
    setTagsInput(value);
    const tags = value.split(',').map(t => t.trim()).filter(Boolean);
    setFormData(prev => ({ ...prev, tags }));
  };

  const addTestCase = () => {
    setFormData(prev => ({
      ...prev,
      testCases: [...prev.testCases, { input: '', expectedOutput: '', isHidden: false }]
    }));
  };

  const updateTestCase = (index: number, field: keyof TestCase, value: any) => {
    setFormData(prev => ({
      ...prev,
      testCases: prev.testCases.map((tc, i) =>
        i === index ? { ...tc, [field]: value } : tc
      )
    }));
  };

  const removeTestCase = (index: number) => {
    setFormData(prev => ({
      ...prev,
      testCases: prev.testCases.filter((_, i) => i !== index)
    }));
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  };

  useEffect(() => {
    if (formData.title) {
      setFormData(prev => ({ ...prev, slug: generateSlug(prev.title) }));
    }
  }, [formData.title]);

  const validateForm = () => {
    if (!formData.title.trim()) return 'Title is required';
    if (!formData.description.trim()) return 'Description is required';
    if (!formData.inputFormat.trim()) return 'Input format is required';
    if (!formData.outputFormat.trim()) return 'Output format is required';
    if (!formData.constraints.trim()) return 'Constraints are required';
    if (!formData.sampleInput.trim()) return 'Sample input is required';
    if (!formData.sampleOutput.trim()) return 'Sample output is required';
    if (!formData.solution.trim()) return 'C++ solution is required';
    if (formData.testCases.length === 0) return 'At least one test case is required';

    for (let i = 0; i < formData.testCases.length; i++) {
      const tc = formData.testCases[i];
      if (!tc.input.trim() || !tc.expectedOutput.trim()) {
        return `Test case ${i + 1} is incomplete`;
      }
    }

    return null;
  };

  const handleSubmit = async () => {
    const error = validateForm();
    if (error) {
      setMessage({ text: error, type: 'error' });
      return;
    }

    if (!profile) return;

    setSubmitting(true);
    setMessage(null);

    try {
      await profileService.createContributorProblem(profile.id, formData);
      setMessage({ text: 'Problem submitted successfully! It is now pending admin approval.', type: 'success' });

      // Reset form
      setFormData({
        title: '',
        slug: '',
        difficulty: 'EASY',
        description: '',
        inputFormat: '',
        outputFormat: '',
        constraints: '',
        sampleInput: '',
        sampleOutput: '',
        explanation: '',
        hints: '',
        tags: [],
        testCases: [{ input: '', expectedOutput: '', isHidden: false }],
        solution: ''
      });
      setTagsInput('');
      setShowForm(false);

      // Reload problems
      await loadMyProblems(profile.id);
    } catch (err: any) {
      console.error(err);
      setMessage({ text: err?.response?.data?.message || 'Failed to submit problem', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplicationSubmit = async () => {
    if (!applicationData.motivation.trim()) {
      setMessage({ text: 'Please explain why you want to become a contributor', type: 'error' });
      return;
    }

    if (!profile) return;

    setSubmitting(true);
    setMessage(null);

    try {
      await profileService.submitContributorApplication(profile.id, applicationData);
      setMessage({
        text: 'Application submitted successfully! We will review your application and get back to you soon.',
        type: 'success'
      });

      // Reset form
      setApplicationData({
        motivation: '',
        experience: ''
      });

      // Reload application status
      await loadApplicationStatus(profile.id);
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to submit application'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getApplicationStatusBadge = (status: string) => {
    const statusConfig: any = {
      'PENDING': { label: 'In Progress', color: '#f59e0b', bgColor: '#fef3c7' },
      'APPROVED': { label: 'Approved', color: '#10b981', bgColor: '#d1fae5' },
      'REJECTED': { label: 'Rejected', color: '#ef4444', bgColor: '#fee2e2' }
    };
    const config = statusConfig[status] || statusConfig['PENDING'];
    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '600',
        color: config.color,
        backgroundColor: config.bgColor
      }}>
        {config.label}
      </span>
    );
  };

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    const colors: any = {
      'PENDING': '#f59e0b',
      'APPROVED': '#10b981',
      'REJECTED': '#ef4444'
    };
    return (
      <span className="status-badge" style={{ color: colors[status] || '#6b7280' }}>
        {status}
      </span>
    );
  };

  if (loading) {
    return <div className="contrib-panel">Loading...</div>;
  }

  // Show application form for non-contributors
  if (!profile?.isContributor) {
    return (
      <div className="contrib-panel">
        <div className="contributor-header">
          <h2>Contributor Access</h2>
          {!applicationStatus && (
            <button
              className="btn-apply-modern"
              onClick={() => setShowApplicationForm(true)}
            >
              Apply for Contributor
            </button>
          )}
        </div>

        {message && (
          <div className={`message-box message-${message.type}`}>
            {message.text}
          </div>
        )}

        {applicationStatus && (
          <div className="application-status-card">
            <div className="status-row">
              <div className="status-info">
                <span className="status-label">Application Status</span>
                {/* Check for Revoked State: Approved app but isContributor is false */}
                {applicationStatus.status === 'APPROVED' && !profile?.isContributor ? (
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#ef4444',
                    backgroundColor: '#fee2e2'
                  }}>
                    Revoked
                  </span>
                ) : (
                  getApplicationStatusBadge(applicationStatus.status)
                )}
              </div>
              <div className="status-date">
                {applicationStatus.status === 'APPROVED' && !profile?.isContributor ? 'Access revoked recently' : `Applied on ${new Date(applicationStatus.createdAt).toLocaleDateString()}`}
              </div>
            </div>
            {applicationStatus.status === 'REJECTED' && applicationStatus.adminNotes && (
              <div className="rejection-note">
                <strong>Note:</strong> {applicationStatus.adminNotes}
              </div>
            )}
            {applicationStatus.status === 'PENDING' && (
              <p className="status-description">Your application is being reviewed by our team. You'll be notified once it's processed.</p>
            )}
            {applicationStatus.status === 'APPROVED' && !profile?.isContributor && (
              <p className="status-description" style={{ color: '#ef4444' }}>
                Your contributor privileges have been revoked by an administrator. Please contact support if you believe this is a mistake.
              </p>
            )}
          </div>
        )}

        {!applicationStatus && !showApplicationForm && (
          <div className="info-box">
            <p>Want to contribute problems to LearnMatrix? Apply to become a contributor and help the community grow!</p>
          </div>
        )}

        {showApplicationForm && !applicationStatus && (
          <div className="application-form">
            <h3>Contributor Application</h3>

            <div className="form-group">
              <label>Why do you want to become a contributor? *</label>
              <textarea
                value={applicationData.motivation}
                onChange={(e) => setApplicationData({ ...applicationData, motivation: e.target.value })}
                rows={5}
                placeholder="Tell us about your motivation, what you hope to contribute, and how you plan to help the community..."
              />
            </div>

            <div className="form-group">
              <label>Relevant Experience (optional)</label>
              <textarea
                value={applicationData.experience}
                onChange={(e) => setApplicationData({ ...applicationData, experience: e.target.value })}
                rows={4}
                placeholder="Describe your background in programming, teaching, or problem creation..."
              />
            </div>

            <div className="form-actions">
              <button
                onClick={handleApplicationSubmit}
                disabled={submitting || !applicationData.motivation.trim()}
                className="btn-submit"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
              <button
                onClick={() => setShowApplicationForm(false)}
                className="btn-cancel"
                type="button"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Contributor panel - show problem creation form
  return (
    <div className="contrib-panel">
      <h2>Contributor Panel</h2>

      {message && (
        <div className={`message-box message-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="contrib-actions-header">
        <button
          className="btn-create-problem"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Create Problem'}
        </button>
      </div>

      {showForm && (
        <div className="problem-form">
          <h3>Create New Problem</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="e.g., Two Sum"
              />
            </div>

            <div className="form-group">
              <label>Slug (auto-generated)</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => handleInputChange('slug', e.target.value)}
                placeholder="two-sum"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Difficulty *</label>
              <select
                value={formData.difficulty}
                onChange={(e) => handleInputChange('difficulty', e.target.value)}
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => handleTagsChange(e.target.value)}
                placeholder="array, hash-table, two-pointers"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={6}
              placeholder="Describe the problem in detail..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Input Format *</label>
              <textarea
                value={formData.inputFormat}
                onChange={(e) => handleInputChange('inputFormat', e.target.value)}
                rows={3}
                placeholder="Describe input format..."
              />
            </div>

            <div className="form-group">
              <label>Output Format *</label>
              <textarea
                value={formData.outputFormat}
                onChange={(e) => handleInputChange('outputFormat', e.target.value)}
                rows={3}
                placeholder="Describe output format..."
              />
            </div>
          </div>

          <div className="form-group">
            <label>Constraints *</label>
            <textarea
              value={formData.constraints}
              onChange={(e) => handleInputChange('constraints', e.target.value)}
              rows={3}
              placeholder="e.g., 1 <= nums.length <= 10^4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Sample Input *</label>
              <textarea
                value={formData.sampleInput}
                onChange={(e) => handleInputChange('sampleInput', e.target.value)}
                rows={4}
                placeholder="Provide sample input..."
              />
            </div>

            <div className="form-group">
              <label>Sample Output *</label>
              <textarea
                value={formData.sampleOutput}
                onChange={(e) => handleInputChange('sampleOutput', e.target.value)}
                rows={4}
                placeholder="Provide sample output..."
              />
            </div>
          </div>

          <div className="form-group">
            <label>Explanation (optional)</label>
            <textarea
              value={formData.explanation}
              onChange={(e) => handleInputChange('explanation', e.target.value)}
              rows={3}
              placeholder="Explain the sample case..."
            />
          </div>

          <div className="form-group">
            <label>Hints (optional)</label>
            <textarea
              value={formData.hints}
              onChange={(e) => handleInputChange('hints', e.target.value)}
              rows={3}
              placeholder="Provide hints to help solve the problem..."
            />
          </div>

          <div className="form-group">
            <label>C++ Solution *</label>
            <textarea
              value={formData.solution}
              onChange={(e) => handleInputChange('solution', e.target.value)}
              rows={10}
              className="code-textarea"
              placeholder="Write your C++ solution here..."
            />
          </div>

          <div className="test-cases-section">
            <div className="section-header">
              <label>Test Cases *</label>
              <button type="button" onClick={addTestCase} className="btn-add-test">
                + Add Test Case
              </button>
            </div>

            {formData.testCases.map((tc, index) => (
              <div key={index} className="test-case-item">
                <div className="test-case-header">
                  <span>Test Case {index + 1}</span>
                  <div className="test-case-actions">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={tc.isHidden}
                        onChange={(e) => updateTestCase(index, 'isHidden', e.target.checked)}
                      />
                      Hidden
                    </label>
                    {formData.testCases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTestCase(index)}
                        className="btn-remove-test"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <div className="test-case-inputs">
                  <div className="form-group">
                    <label>Input</label>
                    <textarea
                      value={tc.input}
                      onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                      rows={3}
                      placeholder="Test case input..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Expected Output</label>
                    <textarea
                      value={tc.expectedOutput}
                      onChange={(e) => updateTestCase(index, 'expectedOutput', e.target.value)}
                      rows={3}
                      placeholder="Expected output..."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-submit"
            >
              {submitting ? 'Submitting...' : 'Submit Problem'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="btn-cancel"
              type="button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="my-problems-section">
        <h3>My Posted Problems</h3>
        {myProblems.length === 0 ? (
          <div className="empty-state">
            <p>You haven't posted any problems yet.</p>
          </div>
        ) : (
          <div className="problems-list">
            {myProblems.map((problem) => (
              <div key={problem.id || problem.slug} className="problem-item">
                <div className="problem-header">
                  <h4>{problem.title}</h4>
                  {getStatusBadge(problem.status)}
                </div>
                <div className="problem-meta">
                  <span className={`difficulty difficulty-${problem.difficulty.toLowerCase()}`}>
                    {problem.difficulty}
                  </span>
                  <span className="problem-date">
                    {problem.createdAt ? new Date(problem.createdAt).toLocaleDateString() : 'Recently'}
                  </span>
                  {problem.tags.length > 0 && (
                    <span className="problem-tags">
                      {problem.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                    </span>
                  )}
                </div>
                {problem.status === 'APPROVED' && (
                  <a
                    href={`/online-judge/problems/${problem.slug}`}
                    className="view-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View in Online Judge →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContributorPanel;
