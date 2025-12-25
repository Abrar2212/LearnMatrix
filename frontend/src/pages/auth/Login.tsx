import React, { useState } from 'react';
import { authService, SignInRequest, SignUpRequest } from '../../services/authService';
import { config } from '../../config/config';
import Button from '../../components/button/button';
import './Auth.css';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Sign In state
  const [signInData, setSignInData] = useState<SignInRequest>({
    usernameOrEmail: '',
    password: ''
  });

  // Sign Up state
  const [signUpData, setSignUpData] = useState<SignUpRequest>({
    username: '',
    email: '',
    password: '',
    fullName: ''
  });

  const handleToggle = () => {
    setIsSignUp(!isSignUp);
    setError('');
    setSuccess('');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await authService.signIn(signInData);
      setSuccess(response.message);
      
      // Redirect to dashboard after 1 second
      // setTimeout(() => {
        window.location.href = '/dashboard';
      // }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await authService.signUp(signUpData);
      setSuccess(response.message);
      
      // Redirect to dashboard after 1 second
      // setTimeout(() => {
        window.location.href = '/dashboard';
      // }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <div className="auth-page">
      <div className={`auth-container ${isSignUp ? 'right-panel-active' : ''}`}>
        {/* Mobile Wave Header */}
        <div className={`mobile-wave-header ${isSignUp ? 'signup-active' : ''}`}>
          <svg className="wave" viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="url(#gradient)" fillOpacity="1" d="M0,160L48,165.3C96,171,192,181,288,181.3C384,181,480,171,576,154.7C672,139,768,117,864,122.7C960,128,1056,160,1152,165.3C1248,171,1344,149,1392,138.7L1440,128L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{stopColor: '#ff416c', stopOpacity: 1}} />
                <stop offset="100%" style={{stopColor: '#ff4b2b', stopOpacity: 1}} />
              </linearGradient>
            </defs>
          </svg>
          <div className="wave-content">
            <h2 className="wave-title">{isSignUp ? 'Create Account' : 'Welcome'}</h2>
            <p className="wave-subtitle">{isSignUp ? 'Sign up to get started' : 'Sign in to your account'}</p>
          </div>
         
        </div>

        {/* Mobile Tab Navigation */}
        <div className="mobile-tab-nav">
          <button 
            type="button"
            className={`tab-btn ${!isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(false);
              setError('');
              setSuccess('');
            }}
          >
            Sign in
          </button>
          <button 
            type="button"
            className={`tab-btn ${isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(true);
              setError('');
              setSuccess('');
            }}
          >
            Sign up
          </button>
        </div>

        {/* Sign Up Form */}
        <div className="form-container sign-up-container">
          <form className="auth-form" onSubmit={handleSignUp}>
            <h1>Create Account</h1>
            <span>Enter your details to register</span>
            
            {error && isSignUp && <div className="error-message">{error}</div>}
            {success && isSignUp && <div className="success-message">{success}</div>}
            
            <input 
              type="text" 
              placeholder="Full Name" 
              value={signUpData.fullName}
              onChange={(e) => setSignUpData({...signUpData, fullName: e.target.value})}
              required
            />
            <input 
              type="text" 
              placeholder="Username" 
              value={signUpData.username}
              onChange={(e) => setSignUpData({...signUpData, username: e.target.value})}
              required
            />
            <input 
              type="email" 
              placeholder="Email" 
              value={signUpData.email}
              onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={signUpData.password}
              onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
              required
              minLength={6}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
            
            <div className="divider">
              <span>or</span>
            </div>
            
            <a href={config.oauthGoogleUrl} className="google-btn google-btn--brand" aria-label="Continue with Google">
              <span className="google-logo" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg" focusable="false">
                  <path fill="#4285F4" d="M533.5 278.4c0-17.4-1.6-34.3-4.6-50.6H272v95.7h146.9c-6.3 34-25.3 62.9-54 82.1v68h87.2c51-47 80.4-116.1 80.4-195.2z"/>
                  <path fill="#34A853" d="M272 544.3c73.6 0 135.4-24.5 180.5-66.6l-87.2-68c-24.2 16.2-55.6 25.8-93.3 25.8-71.6 0-132.4-48.3-154.2-113.1H28.6v70.9C73.6 489.8 166.9 544.3 272 544.3z"/>
                  <path fill="#FBBC05" d="M117.8 323.8c-10.6-31.9-10.6-66.6 0-98.5V154.5H28.6c-39.8 79.7-39.8 174.8 0 254.5l89.2-85.2z"/>
                  <path fill="#EA4335" d="M272 107.8c39.9 0 75.8 13.7 104 40.6l78-78C405.2 24.8 343.4 0 272 0 166.9 0 73.6 54.5 28.6 154.5l89.2 70.8C139.6 156.1 200.4 107.8 272 107.8z"/>
                </svg>
              </span>
              <span className="google-btn-text">Continue with Google</span>
            </a>
          </form>
           
        </div>

        {/* Sign In Form */}
        <div className="form-container sign-in-container">
          <form className="auth-form" onSubmit={handleSignIn}>
            <h1>Sign in</h1>
            <span>Enter your credentials to continue</span>
            
            {error && !isSignUp && <div className="error-message">{error}</div>}
            {success && !isSignUp && <div className="success-message">{success}</div>}
            
            <input 
              type="text" 
              placeholder="Username or Email" 
              value={signInData.usernameOrEmail}
              onChange={(e) => setSignInData({...signInData, usernameOrEmail: e.target.value})}
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={signInData.password}
              onChange={(e) => setSignInData({...signInData, password: e.target.value})}
              required
            />
            <a href="/forgot-password">Forgot your password?</a>
            <button type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            
            <div className="divider">
              <span>or</span>
            </div>
            
            <a href={config.oauthGoogleUrl} className="google-btn google-btn--brand" aria-label="Continue with Google">
              <span className="google-logo" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg" focusable="false">
                  <path fill="#4285F4" d="M533.5 278.4c0-17.4-1.6-34.3-4.6-50.6H272v95.7h146.9c-6.3 34-25.3 62.9-54 82.1v68h87.2c51-47 80.4-116.1 80.4-195.2z"/>
                  <path fill="#34A853" d="M272 544.3c73.6 0 135.4-24.5 180.5-66.6l-87.2-68c-24.2 16.2-55.6 25.8-93.3 25.8-71.6 0-132.4-48.3-154.2-113.1H28.6v70.9C73.6 489.8 166.9 544.3 272 544.3z"/>
                  <path fill="#FBBC05" d="M117.8 323.8c-10.6-31.9-10.6-66.6 0-98.5V154.5H28.6c-39.8 79.7-39.8 174.8 0 254.5l89.2-85.2z"/>
                  <path fill="#EA4335" d="M272 107.8c39.9 0 75.8 13.7 104 40.6l78-78C405.2 24.8 343.4 0 272 0 166.9 0 73.6 54.5 28.6 154.5l89.2 70.8C139.6 156.1 200.4 107.8 272 107.8z"/>
                </svg>
              </span>
              <span className="google-btn-text">Continue with Google</span>
            </a>
          </form>
        </div>

        {/* Overlay Container */}
        <div className="overlay-container">
          <div className="overlay">
            <div className="overlay-panel overlay-left">
              <h1 className='h'>Welcome Back!</h1>
              <p>To keep connected with us please login with your personal info</p>
              <button className="ghost" onClick={handleToggle}>
                Sign In
              </button>
            </div>
            <div className="overlay-panel overlay-right">
              <h1 className='h'>Hello, Friend!</h1>
              <p>Enter your personal details and start journey with us</p>
              <button className="ghost" onClick={handleToggle}>
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
