# Contributor Application Feature - Database Update

## SQL Migration for Applications Table

Run this SQL to create the `contributor_applications` table:

```sql
CREATE TABLE IF NOT EXISTS contributor_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    motivation TEXT NOT NULL,
    experience TEXT,
    portfolio_url VARCHAR(500),
    github_profile VARCHAR(500),
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    admin_notes TEXT,
    reviewed_by BIGINT NULL,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## What This Enables:

1. **Users can apply** for contributor access via the UI
2. **Applications are tracked** with status (PENDING/APPROVED/REJECTED)
3. **Admins can review** applications and approve/reject them
4. **On approval**, the user's `is_contributor` flag is automatically set to TRUE
5. **Users can view** their application history and status

## Testing the Feature:

1. Run the SQL above
2. Restart your backend
3. Login as a regular user (non-contributor)
4. Go to Settings → Contributor
5. Click "Apply for Contributor Access"
6. Fill out the form and submit

## Application Flow:

```
User submits application
        ↓
Status: PENDING
        ↓
Admin reviews (future feature)
        ↓
APPROVED → User gets contributor access
    OR
REJECTED → User can see reason
```

## Future Admin Panel Features:

- View all pending applications
- Approve/reject with notes
- View user profile and history
- Bulk operations
