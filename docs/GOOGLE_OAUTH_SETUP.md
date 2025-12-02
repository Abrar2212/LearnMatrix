# Google OAuth2 Setup Guide

## 1. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Configure OAuth consent screen if prompted
6. Select **Web application**
7. Add these URIs:
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**:
     - `http://localhost:8080/oauth2/callback/google`
     - `http://localhost:3000/oauth2/redirect`
8. Click **Create** and copy:
   - Client ID
   - Client Secret

## 2. Update Backend Configuration

Edit `backend/src/main/resources/application.yml`:

```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: YOUR_GOOGLE_CLIENT_ID_HERE
            client-secret: YOUR_GOOGLE_CLIENT_SECRET_HERE
```

Replace `YOUR_GOOGLE_CLIENT_ID_HERE` and `YOUR_GOOGLE_CLIENT_SECRET_HERE` with actual values.

## 3. Run the Application

**Backend:**

```powershell
cd backend
mvn spring-boot:run
```

**Frontend:**

```powershell
cd frontend
npm run dev
```

## 4. Test Google Login

1. Go to http://localhost:3000
2. Click the Google icon
3. Login with your Google account
4. You'll be redirected to dashboard

## How it Works

1. User clicks Google icon
2. Frontend redirects to: `http://localhost:8080/oauth2/authorize/google`
3. User authenticates with Google
4. Google redirects back to backend: `/oauth2/callback/google`
5. Backend creates/finds user in database
6. Backend redirects to frontend: `http://localhost:3000/oauth2/redirect?token=...`
7. Frontend saves token and redirects to dashboard

## Security Note

For production:

- Use HTTPS
- Update redirect URIs in Google Console
- Change JWT secret in application.yml
