import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

export default function OAuth2RedirectHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const userId = urlParams.get('userId');
    const email = urlParams.get('email');
    const username = urlParams.get('username');

    if (token && userId && email && username) {
      // Store user data
      localStorage.setItem('accessToken', token);
      const userData = {
        userId: parseInt(userId),
        username,
        email,
        roles: ['STUDENT']
      };
      localStorage.setItem('user', JSON.stringify(userData));

      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      // Redirect back to login on error
      navigate('/', { replace: true });
    }
  }, [navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontFamily: 'Montserrat, sans-serif'
    }}>
      <div>
        <h2>Authenticating with Google...</h2>
        <p>Please wait while we log you in.</p>
      </div>
    </div>
  );
}
