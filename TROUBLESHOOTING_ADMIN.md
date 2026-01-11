# Admin Dashboard Troubleshooting

## Issue

Admin Dashboard section not showing in Settings even after setting role_id = 3.

## Backend Status ✅

- Backend is running on port 8080
- ProfileService updated to check `role.getRoleId() == 3` (ADMIN)
- User entity has proper ManyToMany relationship with Role entity
- Role entity correctly maps to `roles` table

## Steps to Debug

### 1. Check Browser Console (MOST IMPORTANT)

Open your browser's Developer Tools (F12) and check the Console tab. Look for these log messages:

```
Current user data: {...}
isAdmin value: true/false
isAdmin state set to: true/false
Sidebar - isAdmin prop: true/false
```

### 2. Verify Database

Run this SQL query to check your roles:

```sql
SELECT u.user_id, u.username, u.email, r.role_id, r.role_name
FROM users u
LEFT JOIN user_roles ur ON u.user_id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.role_id
WHERE u.user_id = YOUR_USER_ID;
```

**Expected Result:** You should see `role_id = 3` and `role_name = 'ADMIN'`

### 3. Test API Directly

In browser console, run:

```javascript
// Get your profile
fetch("http://localhost:8080/api/profile/me", {
  headers: {
    Authorization: "Bearer " + localStorage.getItem("accessToken"),
  },
})
  .then((r) => r.json())
  .then((data) => console.log("Profile data:", data));
```

**Expected Result:** The response should have `"isAdmin": true`

### 4. Check JWT Token

Your JWT token might be cached with old user data. Try:

```javascript
// Clear and re-login
localStorage.removeItem("accessToken");
localStorage.removeItem("refreshToken");
// Then log in again
```

### 5. Verify Settings Page

When you open Settings page, you should see in console:

```
Settings page loaded, active section: Profile
Current user data: {...}
isAdmin value: true
isAdmin state set to: true
Sidebar - isAdmin prop: true
Sidebar - adminItems: [{label: 'Admin Dashboard'}]
```

## Common Issues

### Issue 1: isAdmin is false

**Cause:** User doesn't have role_id = 3 in database
**Fix:**

```sql
INSERT INTO user_roles (user_id, role_id) VALUES (YOUR_USER_ID, 3);
```

### Issue 2: Backend not restarted

**Cause:** Code changes require backend restart
**Fix:**

- Stop backend (Ctrl+C)
- Run: `cd backend; mvn spring-boot:run`

### Issue 3: Old JWT token

**Cause:** JWT token was issued before role was added
**Fix:** Log out and log in again

### Issue 4: Wrong role_id

**Cause:** Used role_id = 2 (INSTRUCTOR) instead of role_id = 3 (ADMIN)
**Fix:**

```sql
-- Remove instructor role if accidentally added
DELETE FROM user_roles WHERE user_id = YOUR_USER_ID AND role_id = 2;
-- Add admin role
INSERT INTO user_roles (user_id, role_id) VALUES (YOUR_USER_ID, 3);
```

## What Should Happen

When everything is working:

1. You log in with a user that has role_id = 3
2. Backend returns `isAdmin: true` in `/api/profile/me`
3. Settings page receives this data
4. Sidebar shows "Admin" section (amber/orange color)
5. Clicking "Admin Dashboard" shows the admin interface

## Current File Changes

- ✅ ProfileService.java - Checks for role_id == 3
- ✅ Settings.tsx - Added isAdmin state and check
- ✅ Sidebar.tsx - Shows Admin section when isAdmin is true
- ✅ Debugging console.log statements added

## Next Steps

1. Open Settings page
2. Open browser console (F12)
3. Share the console output here
4. Run the SQL verification query and share results
