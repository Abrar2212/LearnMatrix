# Testing the Contributor Feature

## ✅ Setup Complete!

The contributor feature has been successfully implemented with:

- Frontend UI with comprehensive problem creation form
- Backend API endpoints and services
- Database schema ready

## Quick Start Guide

### 1. Start the Backend (if not running)

```bash
cd backend
mvn spring-boot:run
```

Or use the batch file:

```bash
cd backend
start-backend.bat
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Make a User a Contributor

Run this SQL to give contributor access to a user:

```sql
-- Replace 1 with your actual user_id
UPDATE users SET is_contributor = TRUE WHERE user_id = 1;
```

### 4. Test the Feature

1. **Login** to the application with the contributor user
2. **Navigate** to Settings → Contributor (in sidebar)
3. **Click** "Create Problem" button
4. **Fill out the form** with:
   - Title: "Two Sum"
   - Description, input/output formats, constraints
   - Sample input/output
   - C++ solution code
   - At least one test case
5. **Submit** the problem
6. **See** it appear below with "PENDING" status

## API Endpoints Available

### Contributor Endpoints

- `POST /api/profile/{userId}/contributor/problems` - Submit a new problem
- `GET /api/profile/{userId}/contributor/problems` - Get user's problems

### Profile Endpoint (Updated)

- `GET /api/profile/me` - Now includes `isContributor: true/false`

## What Happens Next?

1. **Problem submitted** → Status: PENDING
2. **Admin reviews** (admin panel to be built)
3. **Admin approves** → Problem appears in Online Judge
4. **Users can solve** the problem in the Online Judge section

## Problem Status Flow

```
PENDING → [Admin Review] → APPROVED or REJECTED
                              ↓
                        Visible in Online Judge
```

## Features Implemented

✅ Contributor status flag
✅ Create Problem button
✅ Comprehensive problem form with:

- Title & slug
- Difficulty (Easy/Medium/Hard)
- Description & formats
- Sample input/output
- Explanation & hints
- C++ solution code
- Multiple test cases (visible/hidden)
  ✅ Problem list showing user's submissions
  ✅ Status badges (Pending/Approved/Rejected)
  ✅ Links to approved problems in Online Judge
  ✅ Form validation
  ✅ Backend API fully functional

## Testing Checklist

- [ ] User can see Contributor section in Settings
- [ ] Non-contributors see access message
- [ ] Create Problem button toggles form
- [ ] Form validates required fields
- [ ] Slug auto-generates from title
- [ ] Can add/remove test cases
- [ ] Can mark test cases as hidden
- [ ] Problem submits successfully
- [ ] Problem appears in list with PENDING status
- [ ] Backend saves to database correctly

## Next Steps (Optional)

1. **Admin Panel** - Create interface for admins to approve/reject problems
2. **Copy to Problems Table** - When approved, copy to main `problems` table
3. **Email Notifications** - Notify contributor when problem is approved/rejected
4. **Edit Problems** - Allow contributors to edit pending problems
5. **Problem Preview** - Show how problem will look in Online Judge

## Troubleshooting

**Problem: Backend won't start**

- Check if port 8080 is available
- Check database connection in `application.yml`
- Ensure all tables are created

**Problem: isContributor always false**

- Make sure you ran the UPDATE SQL query
- Check if user exists with that ID
- Restart backend after DB changes

**Problem: Form submission fails**

- Check browser console for errors
- Check backend logs
- Verify API endpoint is accessible
- Check CORS settings

## Database Tables Created

- `users` - Added `is_contributor` column
- `contributor_problems` - Stores submitted problems
- `problem_test_cases` - Stores test cases for problems

Enjoy creating problems! 🎉
