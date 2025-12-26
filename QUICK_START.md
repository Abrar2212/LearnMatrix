# Quick Start Guide - LearnMatrix Online Judge

## Step 1: Setup Database

Open MySQL and run:

```sql
CREATE DATABASE learnmatrix CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learnmatrix;
SOURCE c:/Users/abrar/Desktop/Aoop/LearnMatrix/database/schema.sql;
SOURCE c:/Users/abrar/Desktop/Aoop/LearnMatrix/database/online_judge_problems.sql;
```

## Step 2: Start Backend

Open Terminal 1:
```powershell
cd c:\Users\abrar\Desktop\Aoop\LearnMatrix\backend
mvn spring-boot:run
```

Wait until you see "Started LearnMatrixApplication"

## Step 3: Start Frontend

Open Terminal 2:
```powershell
cd c:\Users\abrar\Desktop\Aoop\LearnMatrix\frontend
npm run dev
```

## Step 4: Use the Application

1. Open browser: http://localhost:3000
2. **Sign Up** with a new account
3. **Login** with your credentials
4. Click **"Online Judge"** card on dashboard
5. Browse and solve problems!

## Features:

✅ **15 Problems** (Easy, Medium, Hard)  
✅ **4 Languages** (Java, C++, C, Python)  
✅ **Syntax Highlighting** with Monaco Editor  
✅ **Light/Dark Mode** theme switcher  
✅ **Run Code** to test your solutions  
✅ **Submit** for final evaluation  

## Tips:

- Use the theme toggle (🌙/☀️) to switch modes
- Filter problems by difficulty
- Each problem has sample test cases
- Code templates are auto-loaded for each language

**Enjoy coding! 🚀**
