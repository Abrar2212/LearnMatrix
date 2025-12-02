import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import './Auth.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setError('Invalid reset link');
      setValidating(false);
      return;
    }

    // Validate token
    authService.validateResetToken(token)
      .then(() => {
        setIsValidToken(true);
        setValidating(false);
      })
      .catch(() => {
        setError('This reset link is invalid or has expired');
        setValidating(false);
      });
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authService.resetPassword(token!, newPassword);
      setSuccess(response.message);
      
      // Redirect to login immediately
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <div className="auth-page">
        <div className="auth-container" style={{ width: '450px', minHeight: '300px' }}>
          <div className="form-container" style={{ position: 'relative', width: '100%', opacity: 1 }}>
            <div className="auth-form">
              <h2>Validating reset link...</h2>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isValidToken) {
    return (
      <div className="auth-page">
        <div className="auth-container" style={{ width: '450px', minHeight: '300px' }}>
          <div className="form-container" style={{ position: 'relative', width: '100%', opacity: 1 }}>
            <div className="auth-form">
              <h2>Invalid Reset Link</h2>
              <div className="error-message" style={{ marginTop: '20px' }}>{error}</div>
              <a href="/" style={{ marginTop: '20px', display: 'block' }}>
                Back to Sign In
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container" style={{ width: '450px', minHeight: '450px' }}>
        <div className="form-container" style={{ position: 'relative', width: '100%', opacity: 1 }}>
          <form className="auth-form" onSubmit={handleSubmit}>
            <h1>Reset Password</h1>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              Enter your new password below.
            </p>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
            />

            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <a href="/" style={{ marginTop: '20px' }}>
              Back to Sign In
            </a>
          </form>
        </div>
      </div>
    </div>
  );
}
