# Admin Dashboard Setup Guide

## Problem

The Admin Dashboard is not showing because your user doesn't have the admin role set in the database.

## Solution

### Step 1: Find Your User ID

Run this SQL query in your MySQL database:

```sql
SELECT user_id, username, email, full_name FROM users;
```

### Step 2: Add Admin Role

Once you have your user_id, run this SQL command (replace `1` with your actual user_id):

```sql
-- Make user an ADMIN (role_id = 3)
INSERT INTO user_roles (user_id, role_id) VALUES (1, 3);
```

### Step 3: Verify the Role

Run this to confirm the role was added:

```sql
SELECT u.user_id, u.username, r.role_name
FROM users u
JOIN user_roles ur ON u.user_id = ur.user_id
JOIN roles r ON ur.role_id = r.role_id
WHERE u.user_id = 1;
```

You should see `ADMIN` in the role_name column.

### Step 4: Restart Backend

The backend needs to be restarted to pick up the role changes:

1. Stop the backend (Ctrl+C in the terminal running it)
2. Restart: `cd backend; mvn spring-boot:run`

### Step 5: Refresh Frontend

1. Log out and log back in (or just refresh the page)
2. Go to Settings
3. You should now see "Admin Dashboard" section in the sidebar

## Role IDs Reference

- `role_id = 1`: STUDENT (regular user)
- `role_id = 2`: INSTRUCTOR (can create courses)
- `role_id = 3`: ADMIN (full access to admin dashboard)

## What Changed

- Backend now checks for `role_id = 3` (ADMIN) instead of `role_id = 2`
- Admin Dashboard is now in Settings > Admin Dashboard (amber colored section)
- Removed the separate Admin link from navbar

## Files Updated

- `ProfileService.java` - Changed role check from `roleId == 2` to `roleId == 3`
- Created `set_admin_role.sql` - Helper SQL queries to set admin role
