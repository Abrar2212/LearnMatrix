# LearnMatrix

LearnMatrix is a full-stack learning platform built with Spring Boot and React, offering interactive lessons, quizzes, and gamified features like XP, coins, badges, and leaderboards. It supports community Q&A, peer challenges, and comprehensive authentication including Google OAuth2 and password reset functionality.

## 🚀 Features

- **User Authentication**: Traditional login/signup with JWT tokens
- **Google OAuth2**: Sign in with Google account
- **Password Reset**: Email-based password recovery system
- **Gamification**: XP points, coins, levels, and achievements
- **Interactive Learning**: Courses, lessons, and quizzes
- **Community Features**: Q&A forums and peer challenges
- **Leaderboards**: Track progress and compete with peers
- **Responsive Design**: Beautiful UI with Lora font and modern color scheme

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Java 21** (Eclipse Adoptium JDK 21.0.9 or later)
- **Node.js** (v18 or later) and npm
- **MySQL** (8.0 or later)
- **Maven** (3.6 or later)
- **Git**

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Abrar2212/LearnMatrix.git
```

Then open the folder and switch to the service you want to run:

```bash
# from the project root
cd backend    # run the Spring Boot backend
cd frontend   # run the React frontend
```

### 2. Database Setup

You can run the database locally or use an external (remote) MySQL instance. The application is configured to create/update schema by default using Hibernate's `ddl-auto` setting. The project does not include a distributed copy of the production database schema file.

Local MySQL (quick start):

1. Start MySQL server
2. Create the database:

```sql
CREATE DATABASE learnmatrix;
```

External (remote) MySQL:

- If you will use a database hosted outside your machine (cloud provider, VM, managed MySQL), update the backend connection in `backend/src/main/resources/application.yml` with the remote host and credentials. Example:

```yaml
spring:
  datasource:
    url: jdbc:mysql://db.example.com:3306/learnmatrix?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: remote_user
    password: remote_password
```

- Ensure the remote MySQL server allows connections from your machine's IP (adjust `bind-address` in MySQL config or security group/firewall). For production, use SSL and strong passwords.

- If you need a starting schema and do not have one, either:

  - Enable `spring.jpa.hibernate.ddl-auto=update` to let Hibernate create tables from entities (development only), or
  - Ask the project owner/maintainer for the schema SQL file privately (it is not stored in this repository).

- By default the app uses `spring.jpa.hibernate.ddl-auto=update`. If you want to disable automatic schema changes, set:

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: none
  sql:
    init:
      mode: never
```

### 3. Backend Configuration

Navigate to backend directory:

```bash
cd backend
```

#### Configure `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/learnmatrix?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: root # Your MySQL username
    password: your_password # Your MySQL password

  mail:
    username: your-email@gmail.com # Your Gmail address
    password: your-app-password # Gmail App Password (see below)

  security:
    oauth2:
      client:
        registration:
          google:
            client-id: your-google-client-id # From Google Cloud Console
            client-secret: your-google-client-secret # From Google Cloud Console

app:
  jwt:
    secret: your-256-bit-secret-key-change-in-production # Change for production
```

#### Get Gmail App Password:

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification
3. Go to **App Passwords**
4. Generate password for "Mail"
5. Copy the 16-character password (remove spaces)
6. Use it in `application.yml`

#### Get Google OAuth Credentials:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google+ API**
4. Go to **Credentials** → Create OAuth 2.0 Client ID
5. Set Authorized redirect URI: `http://localhost:8080/oauth2/callback/google`
6. Copy Client ID and Client Secret

### 4. Backend Installation

#### Set Java Home (Windows PowerShell):

```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.9.10-hotspot"
```

#### Install Dependencies and Run:

```bash
mvn clean install
mvn spring-boot:run
```

The backend server will start on `http://localhost:8080`

### 5. Frontend Setup

Open a new terminal and navigate to frontend:

```bash
cd frontend
```

#### Install Dependencies:

```bash
npm install
```

#### Run Development Server:

```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## 🎯 Usage

### Access the Application

Open your browser and go to: `http://localhost:3000`

### Features Available:

1. **Sign Up**: Create a new account with username, email, and password
2. **Sign In**: Login with username/email and password
3. **Google Sign In**: Quick login with Google account
4. **Forgot Password**:
   - Click "Forgot your password?" on login page
   - Enter your email
   - Check console logs for reset link (development mode)
   - Or check your email inbox (if SMTP configured)
   - Click the link and set new password
5. **Dashboard**: View your profile and sign out

## 📱 Access from Mobile Phone

You can access the application from your phone while your computer runs the servers:

### Step 1: Get Your Computer's IP Address

**Windows PowerShell:**

```powershell
ipconfig | Select-String -Pattern "IPv4"
```

Look for the IP address (e.g., `192.168.0.160`)

### Step 2: Configure Backend

Update `backend/src/main/java/com/learnmatrix/config/OAuth2SecurityConfig.java`:

```java
configuration.setAllowedOrigins(Arrays.asList(
    "http://localhost:3000",
    "http://YOUR_IP:3000"  // Replace YOUR_IP with actual IP
));
```

Update `backend/src/main/resources/application.yml`:

```yaml
app:
  oauth2:
    authorized-redirect-uri: http://localhost:3000/oauth2/redirect,http://YOUR_IP:3000/oauth2/redirect
```

### Step 3: Configure Frontend

Update `frontend/.env`:

```env
VITE_API_BASE_URL=http://YOUR_IP:8080/api
```

Update `frontend/vite.config.ts`:

```typescript
server: {
  port: 3000,
  host: '0.0.0.0', // Allow network access
}
```

### Step 4: Allow Through Firewall (Windows)

```powershell
# Allow backend port 8080
New-NetFirewallRule -DisplayName "LearnMatrix Backend" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow

# Allow frontend port 3000
New-NetFirewallRule -DisplayName "LearnMatrix Frontend" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

### Step 5: Connect from Phone

1. Ensure phone and computer are on the **same WiFi network**
2. Open browser on phone
3. Navigate to: `http://YOUR_IP:3000`
4. Use the application normally

**Example:** If your IP is `192.168.0.160`, access: `http://192.168.0.160:3000`

### Troubleshooting Mobile Access

- **Can't connect**: Check both devices are on same WiFi
- **Firewall blocking**: Ensure Windows Firewall allows ports 3000 and 8080
- **IP changed**: Run `ipconfig` again and update configuration
- **CORS errors**: Verify backend CORS configuration includes your IP

## 📁 Project Structure

```
LearnMatrix/
├── backend/                          # Spring Boot backend
│   ├── src/main/java/com/learnmatrix/
│   │   ├── controller/              # REST API controllers
│   │   ├── service/                 # Business logic
│   │   ├── repository/              # JPA repositories
│   │   ├── entity/                  # Database entities
│   │   ├── dto/                     # Data Transfer Objects
│   │   ├── security/                # Security configuration
│   │   └── config/                  # Application configuration
│   └── src/main/resources/
│       └── application.yml          # Configuration file
│
├── frontend/                        # React frontend
│   ├── src/
│   │   ├── pages/                   # React pages
│   │   │   ├── auth/               # Authentication pages
│   │   │   └── Dashboard.tsx       # Dashboard page
│   │   ├── services/               # API services
│   │   └── App.tsx                 # Main app component
│   └── package.json
│
└── README.md                        # This file
```

## 🔧 Tech Stack

### Backend

- **Framework**: Spring Boot 3.2.0
- **Language**: Java 21
- **Database**: MySQL 8.0
- **Security**: Spring Security + OAuth2 Client + JWT
- **Build Tool**: Maven
- **ORM**: Hibernate/JPA
- **Email**: Spring Mail (SMTP)

### Frontend

- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Styling**: Custom CSS with Lora font

## 🔐 Security Features

- **Password Hashing**: BCrypt encryption
- **JWT Tokens**: 24-hour expiration
- **OAuth2**: Google authentication integration
- **CORS**: Configured for localhost:3000
- **Password Reset**: Time-limited tokens (1-hour expiration)
- **Session Management**: Stateless authentication

## 📧 Email Configuration Modes

### Development Mode (Default)

- Reset links logged to backend console
- No email configuration required
- Copy link from console logs

### Production Mode

- Configure Gmail SMTP in `application.yml`
- Emails sent to user's inbox
- Requires valid Gmail App Password

## 🐛 Troubleshooting

### Backend won't start:

- Verify Java 21 is installed: `java -version`
- Check MySQL is running and database exists
- Verify application.yml has correct MySQL credentials
- Check port 8080 is not in use

### Frontend won't start:

- Delete `node_modules` and run `npm install` again
- Check port 3000 is not in use
- Verify Node.js version: `node -version`

### Email not sending:

- Check application.yml mail configuration
- Verify Gmail App Password is correct (no spaces)
- Check email address is correct (@gmail.com not @gamil.com)
- In development, check console logs for reset link

### OAuth not working:

- Verify Google Client ID and Secret in application.yml
- Check redirect URI in Google Cloud Console matches backend
- Ensure Google+ API is enabled

## 📝 API Endpoints

### Authentication

- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login with credentials
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `GET /api/auth/validate-reset-token` - Validate reset token

### OAuth2

- `GET /oauth2/authorize/google` - Initiate Google login
- `GET /oauth2/callback/google` - OAuth callback handler

## 🎨 UI Color Scheme

- **Background**: White (#FFFFFF)
- **Overlay**: Gradient (#E63F6F → #CF0F47 → #A00C39)
- **Buttons**: Black (#000000) with hover effect
- **Text**: Dark gray (#222831)
- **Font**: Lora (serif)

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributors

- **Abrar** - Initial development

## 🙏 Acknowledgments

- Spring Boot for the robust backend framework
- React for the interactive frontend
- Google OAuth2 for authentication services
- MySQL for reliable data storage

---

**Need Help?** Check the `FORGOT_PASSWORD_SETUP.md` for detailed password reset configuration.

For issues or questions, please open an issue on GitHub.
