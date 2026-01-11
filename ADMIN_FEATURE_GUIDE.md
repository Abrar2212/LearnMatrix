# Admin Feature Setup Guide

## Overview

The admin feature allows designated users to review and approve/reject contributor applications and problem submissions through a dedicated admin dashboard.

## Database Setup

### 1. Add is_admin Column

Run the SQL migration:

```sql
ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE AFTER is_contributor;
CREATE INDEX idx_users_is_admin ON users(is_admin);
```

### 2. Set Admin User

To make a user an admin, update their record:

```sql
UPDATE users SET is_admin = TRUE WHERE user_id = YOUR_USER_ID;
```

To find your user_id:

```sql
SELECT user_id, username, email, is_admin FROM users WHERE email = 'your.email@example.com';
```

## Features

### Admin Dashboard

- **Location**: `/admin` route (accessible via navbar "Admin" link for admin users)
- **Two Main Tabs**:
  1. **Applications Tab**: Review contributor applications
  2. **Problems Tab**: Review problem submissions

### Applications Management

Admin can:

- View all contributor applications with status (PENDING, APPROVED, REJECTED)
- See applicant's:
  - Motivation statement
  - Experience
  - Portfolio URL
  - GitHub profile
- **Approve** applications:
  - Sets application status to APPROVED
  - Automatically grants contributor access (`is_contributor = TRUE`)
  - Optional: Add approval notes
- **Reject** applications:
  - Sets application status to REJECTED
  - Required: Provide rejection reason
  - Rejection notes are visible to the applicant

### Problems Management

Admin can:

- View all problem submissions with status
- See problem details:
  - Title, slug, difficulty
  - Description preview
  - Creator user ID
- **Approve** problems:
  - Sets problem status to APPROVED
  - Problem becomes visible in contributor's dashboard
  - Optional: Add approval notes
- **Reject** problems:
  - Sets problem status to REJECTED
  - Required: Provide rejection reason
  - Rejection reason helps contributors improve

## User Experience Flow

### For Regular Users:

1. Submit contributor application via Settings > Contributor Panel
2. Application status shows as "In Progress" (PENDING)
3. After admin review:
   - **If Approved**: Button disappears, can now create problems
   - **If Rejected**: See rejection reason, can reapply

### For Contributors:

1. Create problem via Contributor Panel
2. Problem status shows as PENDING
3. After admin review:
   - **If Approved**: Problem becomes visible in Online Judge
   - **If Rejected**: See rejection reason, can revise and resubmit

### For Admins:

1. "Admin" link appears in navbar (orange color)
2. Click to access admin dashboard
3. Review pending applications and problems
4. Click "Review" button on any item
5. Add optional/required notes
6. Confirm approval or rejection

## API Endpoints

### Admin Applications

- `GET /api/admin/applications` - Get all applications
- `GET /api/admin/applications/pending` - Get pending only
- `POST /api/admin/applications/{id}/approve` - Approve with optional notes
- `POST /api/admin/applications/{id}/reject` - Reject with required notes

### Admin Problems

- `GET /api/admin/problems` - Get all problems
- `GET /api/admin/problems/pending` - Get pending only
- `POST /api/admin/problems/{id}/approve` - Approve with optional notes
- `POST /api/admin/problems/{id}/reject` - Reject with required notes

## Frontend Files

### New Files Created:

- `frontend/src/pages/admin/AdminDashboard.tsx` - Main admin dashboard component
- `frontend/src/pages/admin/AdminDashboard.css` - Admin dashboard styles

### Modified Files:

- `frontend/src/App.tsx` - Added `/admin` route
- `frontend/src/components/navbar/navbar.tsx` - Added admin link for admin users
- `frontend/src/services/profileService.ts` - Added admin API methods

## Backend Files

### New Files Created:

- `backend/src/main/java/com/learnmatrix/controller/AdminController.java` - Admin REST endpoints

### Modified Files:

- `backend/src/main/java/com/learnmatrix/entity/User.java` - Added `isAdmin` field
- `backend/src/main/java/com/learnmatrix/dto/ProfileDTO.java` - Added `isAdmin` field
- `backend/src/main/java/com/learnmatrix/service/ProfileService.java` - Map `isAdmin` field
- `backend/src/main/java/com/learnmatrix/service/ContributorApplicationService.java` - Admin approval/rejection methods
- `backend/src/main/java/com/learnmatrix/service/ContributorProblemService.java` - Admin approval/rejection methods

## Testing

### 1. Set Up Admin User

```sql
-- Make yourself admin
UPDATE users SET is_admin = TRUE WHERE email = 'your.email@example.com';
```

### 2. Test Application Flow

1. Create a second test account (non-admin)
2. Submit contributor application
3. Login as admin
4. Go to `/admin` (Admin link in navbar)
5. Review and approve/reject application
6. Verify applicant sees updated status

### 3. Test Problem Flow

1. As contributor, submit a problem
2. Login as admin
3. Review and approve/reject problem
4. Verify contributor sees updated status

## Security Considerations

### Current Implementation:

- Admin endpoints at `/api/admin/*` are accessible to authenticated users
- Frontend checks `isAdmin` flag to show/hide admin UI

### Recommended Enhancements:

1. **Backend Authorization**: Add `@PreAuthorize("hasRole('ADMIN')")` to AdminController
2. **Role-Based Access**: Use Spring Security roles instead of boolean flag
3. **Audit Logging**: Track who approved/rejected what and when
4. **Email Notifications**: Notify users when their submissions are reviewed

### Example Spring Security Configuration:

```java
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    // ... endpoints
}
```

## Future Enhancements

### Phase 1 (Immediate):

- [x] Admin dashboard UI
- [x] Application approval/rejection
- [x] Problem approval/rejection
- [ ] Backend role-based authorization

### Phase 2 (Soon):

- [ ] Copy approved problems to main problems table (for Online Judge visibility)
- [ ] Email notifications to users
- [ ] Admin activity audit log
- [ ] Bulk actions (approve/reject multiple items)

### Phase 3 (Future):

- [ ] User management (ban/unban users)
- [ ] Problem editing by admins
- [ ] Analytics dashboard (approval rates, popular problems, etc.)
- [ ] Comment system for admin-contributor communication

## Troubleshooting

### Admin Link Not Showing

1. Check database: `SELECT is_admin FROM users WHERE user_id = YOUR_ID`
2. Clear localStorage and re-login
3. Check browser console for errors

### 403 Forbidden on Admin Endpoints

1. Verify JWT token is being sent
2. Check backend logs for authentication errors
3. Ensure user has `is_admin = TRUE` in database

### Application/Problem Not Updating After Approval

1. Check backend logs for errors
2. Verify database transaction committed
3. Reload the page or refetch data

## Contact & Support

For issues or questions about the admin feature, check:

1. Backend logs: `backend/logs/`
2. Frontend console: Browser DevTools > Console
3. Database state: Query `users`, `contributor_applications`, `contributor_problems` tables
