# Backend Setup Guide

## Prerequisites

- Java 17 or higher
- Maven 3.6 or higher
- MySQL 8.0

## Installation Steps

### 1. Install Java (if not already installed)

Download and install JDK 17 from:
https://www.oracle.com/java/technologies/downloads/#java17

Verify installation:

```powershell
java -version
```

### 2. Install Maven

Download Maven from:
https://maven.apache.org/download.cgi

Extract to: `C:\Program Files\Apache\maven`

Add to System PATH:

1. Open "Environment Variables"
2. Edit "Path" variable
3. Add: `C:\Program Files\Apache\maven\bin`
4. **IMPORTANT**: Close and reopen PowerShell/Terminal

Verify installation:

```powershell
mvn -version
```

### 3. Configure MySQL

Update `application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/learnmatrix
    username: root
    password: YOUR_MYSQL_PASSWORD
```

Create database:

```sql
CREATE DATABASE learnmatrix;
```

Run schema:

```sql
USE learnmatrix;

```

### 4. Run Backend

**Option A: Using Maven (after PATH is set)**

```powershell
cd .\backend\
mvn clean install
mvn spring-boot:run
```

### 5. Verify Backend is Running

Open browser: http://localhost:8080
You should see a response (might be 404 or Whitelabel error page, that's OK)

## Troubleshooting

### Maven not recognized after adding to PATH

- Close ALL PowerShell/Terminal windows
- Open NEW PowerShell window
- Try `mvn -version` again

### If still not working

Use IDE approach (IntelliJ IDEA Community Edition is free):

1. Download from: https://www.jetbrains.com/idea/download/
2. Open backend folder
3. Wait for dependencies
4. Run application

### Database connection error

- Check MySQL is running
- Verify username/password in `application.yml`
- Ensure database `learnmatrix` exists

## Running the Full Application

### Terminal 1 - Backend

```powershell
cd backend
mvn spring-boot:run
```

Backend runs on: http://localhost:8080

### Terminal 2 - Frontend

```powershell
cd frontend
npm run dev
```

Frontend runs on: http://localhost:3000

## Default Test User

After running the schema, you can create a test user through the signup form or manually:

- The application uses bcrypt for password hashing
- Use the signup form to create your first user
