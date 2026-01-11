# Database Schema Updates for Contributor Feature

## Required Database Changes

### 1. Add `isContributor` column to `users` table

```sql
ALTER TABLE users
ADD COLUMN is_contributor BOOLEAN DEFAULT FALSE;
```

### 2. Create `contributor_problems` table

```sql
CREATE TABLE contributor_problems (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    difficulty ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL,
    description TEXT NOT NULL,
    input_format TEXT NOT NULL,
    output_format TEXT NOT NULL,
    constraints TEXT NOT NULL,
    sample_input TEXT NOT NULL,
    sample_output TEXT NOT NULL,
    explanation TEXT,
    hints TEXT,
    tags JSON,
    solution TEXT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    approved_by BIGINT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3. Create `problem_test_cases` table

```sql
CREATE TABLE problem_test_cases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    contributor_problem_id BIGINT NOT NULL,
    input TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_hidden BOOLEAN DEFAULT FALSE,
    sequence_order INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contributor_problem_id) REFERENCES contributor_problems(id) ON DELETE CASCADE,
    INDEX idx_problem_id (contributor_problem_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 4. Update existing `problems` table (if needed)

If you want to track which problems came from contributors in the main problems table:

```sql
ALTER TABLE problems
ADD COLUMN author_id BIGINT NULL,
ADD COLUMN source ENUM('SYSTEM', 'CONTRIBUTOR') DEFAULT 'SYSTEM',
ADD FOREIGN KEY (author_id) REFERENCES users(user_id) ON DELETE SET NULL;
```

## Sample Data for Testing

### Make a user a contributor:

```sql
-- Replace 1 with the actual user_id you want to make a contributor
UPDATE users
SET is_contributor = TRUE
WHERE user_id = 1;
```

### Create an admin user (if needed):

```sql
-- First create an admin role if not exists
INSERT INTO roles (role_name)
VALUES ('ADMIN')
ON DUPLICATE KEY UPDATE role_name = role_name;

-- Assign admin role to a user
INSERT INTO user_roles (user_id, role_id)
SELECT 1, role_id FROM roles WHERE role_name = 'ADMIN'
ON DUPLICATE KEY UPDATE user_id = user_id;
```

## Complete Migration Script

Here's the complete script you can run:

```sql
-- 1. Add is_contributor column to users
ALTER TABLE users
ADD COLUMN is_contributor BOOLEAN DEFAULT FALSE;

-- 2. Create contributor_problems table
CREATE TABLE IF NOT EXISTS contributor_problems (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    difficulty ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL,
    description TEXT NOT NULL,
    input_format TEXT NOT NULL,
    output_format TEXT NOT NULL,
    constraints TEXT NOT NULL,
    sample_input TEXT NOT NULL,
    sample_output TEXT NOT NULL,
    explanation TEXT,
    hints TEXT,
    tags JSON,
    solution TEXT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    approved_by BIGINT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Create problem_test_cases table
CREATE TABLE IF NOT EXISTS problem_test_cases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    contributor_problem_id BIGINT NOT NULL,
    input TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_hidden BOOLEAN DEFAULT FALSE,
    sequence_order INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contributor_problem_id) REFERENCES contributor_problems(id) ON DELETE CASCADE,
    INDEX idx_problem_id (contributor_problem_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Update problems table to track contributors (optional)
ALTER TABLE problems
ADD COLUMN IF NOT EXISTS author_id BIGINT NULL,
ADD COLUMN IF NOT EXISTS source ENUM('SYSTEM', 'CONTRIBUTOR') DEFAULT 'SYSTEM';

-- Add foreign key if columns were just created
ALTER TABLE problems
ADD CONSTRAINT fk_problems_author
FOREIGN KEY (author_id) REFERENCES users(user_id) ON DELETE SET NULL;

-- 5. Make a test user a contributor (replace user_id = 1 with your test user)
UPDATE users
SET is_contributor = TRUE
WHERE user_id = 1;

COMMIT;
```

## Notes:

1. **tags JSON column**: Stores problem tags as a JSON array. Example: `["array", "hash-table", "two-pointers"]`

2. **Status workflow**:

   - PENDING: Initial state when contributor submits a problem
   - APPROVED: Admin approved, problem will be copied to main problems table and visible in Online Judge
   - REJECTED: Admin rejected, contributor can see rejection reason

3. **Test cases**: Stored separately in `problem_test_cases` table, linked to contributor_problems

4. **Solution**: Stores the C++ solution code submitted by the contributor

5. **approved_by and approved_at**: Track which admin approved the problem and when

## Backend API Endpoints Needed:

The frontend expects these endpoints:

1. `POST /api/profile/{userId}/contributor/problems` - Create a problem
2. `GET /api/profile/{userId}/contributor/problems` - Get user's submitted problems
3. `GET /api/profile/me` - Should include `isContributor` field in response

## Admin Panel Endpoints (Future):

For admin approval functionality:

1. `GET /api/admin/contributor/problems?status=PENDING` - List pending problems
2. `PUT /api/admin/contributor/problems/{id}/approve` - Approve a problem
3. `PUT /api/admin/contributor/problems/{id}/reject` - Reject with reason
