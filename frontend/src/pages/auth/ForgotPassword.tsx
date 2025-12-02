import React, { useState } from 'react';
import { authService } from '../../services/authService';
import './Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.forgotPassword(email);
      setSuccess(response.message);
      setEmail('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container" style={{ width: '450px', minHeight: '400px' }}>
        <div className="form-container" style={{ position: 'relative', width: '100%', opacity: 1 }}>
          <form className="auth-form" onSubmit={handleSubmit}>
            <h1>Forgot Password?</h1>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              Enter your email address and we'll send you a link to reset your password.
            </p>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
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
