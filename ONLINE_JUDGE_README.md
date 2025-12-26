# LearnMatrix Online Judge - LeetCode Style

A complete online judge system with 15 coding problems, support for 4 programming languages (Java, C++, C, Python), Monaco code editor with syntax highlighting, and light/dark mode theme switching.

## 🚀 Features

- ✅ **15 Coding Problems** - Easy, Medium, and Hard difficulty levels
- ✅ **4 Programming Languages** - Java, C++, C, and Python
- ✅ **Monaco Code Editor** - Professional IDE-like experience with syntax highlighting
- ✅ **Light & Dark Mode** - Toggle between themes
- ✅ **Authentication Required** - Login to access the judge
- ✅ **Real-time Code Execution** - Run and test your code
- ✅ **LeetCode-style UI** - Familiar and professional interface

## 📋 Prerequisites

- **Java 21**
- **Maven 3.8+**
- **MySQL 8.0**
- **Node.js 18+**
- **Compilers**: gcc, g++ (for C/C++), python3, javac

## 🛠️ Installation

### 1. Database Setup

```sql
-- Create database
CREATE DATABASE learnmatrix CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learnmatrix;

-- Run the main schema
SOURCE database/schema.sql;

-- Insert online judge problems
SOURCE database/online_judge_problems.sql;
```

### 2. Backend Setup

```powershell
cd backend

# First time only - compile
mvn clean install

# Start backend (Option 1 - Batch file)
.\start-backend.bat

# OR Option 2 - PowerShell script
powershell -ExecutionPolicy Bypass -File .\start-backend.ps1

# OR Option 3 - Direct command (after setting JAVA_HOME)
# Note: You may need to restart your terminal after setting JAVA_HOME
mvn spring-boot:run
```

Backend will start on http://localhost:8080

**Note:** If you get "JAVA_HOME not defined" error, use the batch file (`start-backend.bat`) or PowerShell script which automatically sets the required environment variables.

### 3. Frontend Setup

```powershell
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will start on http://localhost:3000

## 🎯 Usage

1. **Register/Login** - Create an account or login
2. **Navigate to Online Judge** - Click "Online Judge" card on dashboard
3. **Browse Problems** - Filter by difficulty (Easy/Medium/Hard)
4. **Solve Problems** - Click on any problem to start coding
5. **Select Language** - Choose from Java, C++, C, or Python
6. **Write Code** - Use the Monaco editor with syntax highlighting
7. **Run Code** - Test your solution
8. **Submit** - Submit your final solution

## 💡 Problem List

### Easy (7 Problems)

1. Two Sum
2. Reverse Integer
3. Palindrome Number
4. Valid Parentheses
5. Merge Two Sorted Lists
6. Climbing Stairs
7. Binary Search
8. Fibonacci Number

### Medium (6 Problems)

9. Maximum Subarray
10. Longest Substring Without Repeating Characters
11. Container With Most Water
12. 3Sum
13. Search in Rotated Sorted Array
14. Longest Palindromic Substring
15. Merge Intervals

## 🎨 Theme Switching

Click the theme toggle button (🌙/☀️) in the top right corner of the problem page to switch between light and dark modes. Your preference is saved in local storage.

## 🔧 Technology Stack

### Backend

- Spring Boot 3.4.0
- Java 21
- MySQL 8.0
- JWT Authentication
- Code Execution Engine

### Frontend

- React 18
- TypeScript
- Monaco Editor (VS Code editor)
- Vite
- Axios

## 📝 Code Templates

Each language comes with a pre-filled template:

**Java:**

```java
import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Your code here
        sc.close();
    }
}
```

**C++:**

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // Your code here
    return 0;
}
```

**C:**

```c
#include <stdio.h>
#include <stdlib.h>

int main() {
    // Your code here
    return 0;
}
```

**Python:**

```python
# Read input
# Your code here
# Print output
```

## 🔐 Authentication

The online judge is protected by authentication. Users must:

1. Create an account
2. Login with credentials
3. JWT tokens are used for API authentication

## 🧪 Testing

Test your solutions with:

- Sample test cases (visible)
- Hidden test cases (for final evaluation)
- Real-time execution feedback
- Performance metrics (execution time, memory)

## 📊 Scoring

- Each test case has equal weight
- Final score = (Passed test cases / Total test cases) × 100
- Status types: ACCEPTED, WRONG_ANSWER, COMPILE_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED

## 🚨 Troubleshooting

### Backend won't start

- Check MySQL is running
- Verify database credentials in `application.yml`
- Ensure port 8080 is available

### Frontend won't compile

- Run `npm install` to ensure all dependencies are installed
- Clear node_modules and reinstall if needed

### Code won't execute

- Check that compilers are installed:
  - `java -version`
  - `g++ --version`
  - `gcc --version`
  - `python3 --version`

### Theme not persisting

- Check browser local storage is enabled
- Clear browser cache and try again

## 📖 API Endpoints

```
GET  /api/online-judge/problems              - List all problems
GET  /api/online-judge/problems/{slug}       - Get problem details
GET  /api/online-judge/languages             - Get supported languages
POST /api/online-judge/submissions           - Submit code
GET  /api/online-judge/submissions/user      - Get user submissions
```

## 🎓 Learning Path

1. Start with Easy problems to understand the system
2. Practice different data structures and algorithms
3. Try all 4 languages to improve versatility
4. Progress to Medium and Hard problems
5. Track your progress and solved problems

## 💻 Development

To contribute or modify:

1. Backend code: `backend/src/main/java/com/learnmatrix/onlinejudge`
2. Frontend code: `frontend/src/pages/online-judge`
3. Problems: `database/online_judge_problems.sql`

## 📄 License

MIT License - Feel free to use and modify

## 🤝 Support

For issues or questions:

- Check the troubleshooting section
- Review backend logs for errors
- Inspect browser console for frontend issues

---

**Happy Coding! 🎉**
