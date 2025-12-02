# Forgot Password Feature - Setup Guide

## Features Implemented

### Backend (Spring Boot)

1. **Password Reset Request** - User requests password reset by email
2. **Email Notification** - System sends reset link via email
3. **Token Validation** - Validates reset tokens (1-hour expiration)
4. **Password Update** - Updates user password securely

### Frontend (React)

1. **Forgot Password Page** - User enters email to receive reset link
2. **Reset Password Page** - User sets new password using token from email
3. **Token Validation** - Validates token before allowing password reset

## Backend Components Created

### Entities

- `PasswordResetToken.java` - Stores reset tokens with expiration

### DTOs

- `ForgotPasswordRequest.java` - Email input
- `ResetPasswordRequest.java` - Token and new password input

### Services

- `EmailService.java` - Sends password reset emails
- `PasswordResetService.java` - Handles reset logic

### Repository

- `PasswordResetTokenRepository.java` - Token data access

### API Endpoints

- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `GET /api/auth/validate-reset-token?token=xxx` - Validate token

## Email Configuration Required

You need to configure email settings in `application.yml`:

```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: your-email@gmail.com # Replace with your Gmail
    password: your-app-password # Replace with Gmail App Password
```

### How to Get Gmail App Password:

1. Go to Google Account settings
2. Enable 2-Step Verification
3. Go to Security → App Passwords
4. Generate app password for "Mail"
5. Use that password in application.yml

**Note:** You can use any SMTP service (Gmail, SendGrid, Mailgun, etc.)

## Database Migration

The `PasswordResetToken` entity will create this table automatically:

```sql
CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    expiry_date DATETIME NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

## Frontend Routes Added

- `/forgot-password` - Email input page
- `/reset-password?token=xxx` - Password reset page (from email link)

## Testing the Feature

### 1. Request Password Reset

```bash
curl -X POST http://localhost:8080/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

### 2. Reset Password

```bash
curl -X POST http://localhost:8080/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token": "token-from-email", "newPassword": "newPassword123"}'
```

## User Flow

1. User clicks "Forgot your password?" on login page
2. User enters email address
3. System sends email with reset link
4. User clicks link in email (opens reset password page)
5. User enters new password twice
6. System validates token and updates password
7. User redirected to login page

## Security Features

- ✅ Tokens expire after 1 hour
- ✅ Tokens are single-use (marked as used after reset)
- ✅ Passwords are securely hashed with BCrypt
- ✅ Token validation before password reset
- ✅ Old tokens deleted when new reset requested

## Next Steps

1. **Configure Email**: Update `application.yml` with your email credentials
2. **Test Locally**: Try the forgot password flow
3. **Customize Email**: Modify `EmailService.java` to change email template
4. **Add Rate Limiting**: Prevent spam reset requests (optional)
5. **Production Config**: Use environment variables for email credentials

## Frontend Usage

Users can now:

- Click "Forgot your password?" on the login page
- Enter their email to receive a reset link
- Click the link in the email to set a new password
- Return to login with their new password

All styling matches your existing auth page design!
