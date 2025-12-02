# LearnMatrix Database - Entity Relationship Diagram

## Domain Overview

The LearnMatrix database is organized into 7 main domains:

1. **User Management** - Users, Roles, Authentication
2. **Learning Content** - Courses, Lessons, Categories
3. **Quiz System** - Quizzes, Questions, Attempts
4. **Gamification** - XP, Coins, Badges, Leaderboards
5. **Community** - Forums, Posts, Comments, Votes
6. **Challenges** - Peer-to-peer quiz challenges
7. **System** - Notifications, Reviews, Settings

---

## ER Diagram (ASCII)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          USER MANAGEMENT DOMAIN                              │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────┐                ┌──────────────┐                ┌──────────────┐
    │    roles     │                │ user_roles   │                │    users     │
    ├──────────────┤                ├──────────────┤                ├──────────────┤
    │ role_id (PK) │◄───────────────┤ role_id (FK) │                │ user_id (PK) │
    │ role_name    │                │ user_id (FK) │────────────────┤ username     │
    │ description  │                └──────────────┘                │ email        │
    │ created_at   │                                                │ password_hash│
    └──────────────┘                                                │ full_name    │
                                                                    │ total_xp     │
                                                                    │ total_coins  │
                                                                    │ current_level│
                                                                    │ created_at   │
                                                                    └──────────────┘
                                                                           │
                ┌──────────────────────────────────────────────────────────┼─────────────┐
                │                                                          │             │
                │                                                          │             │

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                          LEARNING CONTENT DOMAIN                                       │
└───────────────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │ categories   │          │   courses    │          │   lessons    │
    ├──────────────┤          ├──────────────┤          ├──────────────┤
    │category_id(PK)│◄─────────┤category_id(FK)│         │ lesson_id(PK)│
    │category_name │          │ course_id(PK)│◄─────────┤ course_id(FK)│
    │ description  │          │ title        │          │ lesson_number│
    └──────────────┘          │ instructor_id│◄──(user) │ title        │
                              │ difficulty   │          │ content_type │
                              │ is_published │          │ xp_reward    │
                              └──────────────┘          └──────────────┘
                                     │                         │
                          ┌──────────┼──────────┐              │
                          │                     │              │
                  ┌──────────────┐    ┌──────────────┐  ┌──────────────┐
                  │ enrollments  │    │course_reviews│  │lesson_progress│
                  ├──────────────┤    ├──────────────┤  ├──────────────┤
                  │enrollment_id │    │ review_id(PK)│  │progress_id(PK)│
                  │ user_id (FK) │    │ course_id(FK)│  │ user_id (FK) │
                  │ course_id(FK)│    │ user_id (FK) │  │ lesson_id(FK)│
                  │ progress_%   │    │ rating       │  │ is_completed │
                  │ enrolled_at  │    │ review_text  │  │ time_spent   │
                  └──────────────┘    └──────────────┘  └──────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                              QUIZ SYSTEM DOMAIN                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │   quizzes    │          │quiz_questions│          │quiz_answer   │
    ├──────────────┤          ├──────────────┤          │   _options   │
    │ quiz_id (PK) │◄─────────┤ question_id  │◄─────────┼──────────────┤
    │ lesson_id(FK)│          │ quiz_id (FK) │          │ option_id(PK)│
    │ course_id(FK)│          │ question_text│          │question_id(FK)│
    │ title        │          │ question_type│          │ option_text  │
    │ time_limit   │          │ points       │          │ is_correct   │
    │ xp_reward    │          └──────────────┘          └──────────────┘
    └──────────────┘                 │
           │                         │
           │                         │
    ┌──────────────┐          ┌──────────────┐
    │quiz_attempts │          │user_answers  │
    ├──────────────┤          ├──────────────┤
    │ attempt_id(PK)│◄─────────┤ answer_id(PK)│
    │ quiz_id (FK) │          │ attempt_id(FK)│
    │ user_id (FK) │          │question_id(FK)│
    │ score        │          │selected_opt  │
    │ is_passed    │          │ is_correct   │
    │ started_at   │          │ points_earned│
    └──────────────┘          └──────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                          GAMIFICATION DOMAIN                                           │
└───────────────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │   badges     │          │ user_badges  │          │xp_transactions│
    ├──────────────┤          ├──────────────┤          ├──────────────┤
    │ badge_id (PK)│◄─────────┤user_badge_id │          │transaction_id│
    │ badge_name   │          │ user_id (FK) │          │ user_id (FK) │
    │ description  │          │ badge_id (FK)│          │ xp_amount    │
    │ requirement  │          │ earned_at    │          │ type         │
    └──────────────┘          └──────────────┘          └──────────────┘

    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │coin_trans    │          │ leaderboards │          │daily_streaks │
    │  _actions    │          ├──────────────┤          ├──────────────┤
    ├──────────────┤          │leaderboard_id│          │ streak_id(PK)│
    │transaction_id│          │ user_id (FK) │          │ user_id (FK) │
    │ user_id (FK) │          │ type         │          │current_streak│
    │ coin_amount  │          │ score        │          │longest_streak│
    │ type         │          │ rank_position│          │last_login    │
    └──────────────┘          └──────────────┘          └──────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                            COMMUNITY DOMAIN                                            │
└───────────────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │forum_        │          │    posts     │          │  comments    │
    │ categories   │          ├──────────────┤          ├──────────────┤
    ├──────────────┤          │ post_id (PK) │          │comment_id(PK)│
    │category_id(PK)│◄─────────┤category_id(FK)│         │ post_id (FK) │
    │category_name │          │ user_id (FK) │         │ user_id (FK) │
    └──────────────┘          │ course_id(FK)│         │parent_cmt_id │
                              │ title        │◄─────────┤ content      │
                              │ content      │          │is_accepted   │
                              │ post_type    │          │ upvotes      │
                              │ is_answered  │          └──────────────┘
                              │ upvotes      │                 │
                              └──────────────┘                 │
                                     │                         │
                          ┌──────────┴──────────┐       ┌──────┴──────┐
                          │                     │       │             │
                  ┌──────────────┐    ┌──────────────┐  ┌──────────────┐
                  │  post_votes  │    │comment_votes │  │              │
                  ├──────────────┤    ├──────────────┤  │              │
                  │ vote_id (PK) │    │ vote_id (PK) │  │              │
                  │ user_id (FK) │    │ user_id (FK) │  │              │
                  │ post_id (FK) │    │comment_id(FK)│  │              │
                  │ vote_type    │    │ vote_type    │  │              │
                  └──────────────┘    └──────────────┘  └──────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                            CHALLENGES DOMAIN                                           │
└───────────────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────────────────────────────────────┐
    │                   challenges                         │
    ├──────────────────────────────────────────────────────┤
    │ challenge_id (PK)                                    │
    │ challenger_id (FK) ──────────► users.user_id        │
    │ challenged_id (FK) ──────────► users.user_id        │
    │ quiz_id (FK) ────────────────► quizzes.quiz_id      │
    │ winner_id (FK) ──────────────► users.user_id        │
    │ status (PENDING/ACCEPTED/REJECTED/COMPLETED)        │
    │ challenger_score                                     │
    │ challenged_score                                     │
    │ created_at                                           │
    │ completed_at                                         │
    └──────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                            SYSTEM DOMAIN                                               │
└───────────────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐          ┌──────────────────────┐
    │   notifications      │          │  system_settings     │
    ├──────────────────────┤          ├──────────────────────┤
    │ notification_id (PK) │          │ setting_id (PK)      │
    │ user_id (FK)         │          │ setting_key          │
    │ notification_type    │          │ setting_value        │
    │ title                │          │ description          │
    │ message              │          │ updated_at           │
    │ reference_type       │          └──────────────────────┘
    │ reference_id         │
    │ is_read              │
    │ created_at           │
    └──────────────────────┘
```

---

## Relationship Cardinality

### User Management

- **users ↔ roles**: Many-to-Many (via `user_roles`)
  - One user can have multiple roles
  - One role can be assigned to multiple users

### Learning Content

- **categories ↔ courses**: One-to-Many
  - One category can have many courses
  - Each course belongs to one category
- **users ↔ courses** (as instructor): One-to-Many
  - One instructor can create many courses
  - Each course has one instructor
- **courses ↔ lessons**: One-to-Many
  - One course has many lessons
  - Each lesson belongs to one course
- **users ↔ enrollments ↔ courses**: Many-to-Many
  - One user can enroll in many courses
  - One course can have many enrolled users
- **users ↔ lesson_progress ↔ lessons**: Many-to-Many
  - One user can track progress for many lessons
  - One lesson can have progress tracked by many users

### Quiz System

- **lessons ↔ quizzes**: One-to-Many (optional)
  - One lesson can have multiple quizzes
  - Each quiz belongs to one lesson or course
- **quizzes ↔ quiz_questions**: One-to-Many
  - One quiz has many questions
  - Each question belongs to one quiz
- **quiz_questions ↔ quiz_answer_options**: One-to-Many
  - One question has multiple answer options
  - Each option belongs to one question
- **users ↔ quiz_attempts ↔ quizzes**: Many-to-Many
  - One user can attempt multiple quizzes
  - One quiz can be attempted by multiple users
- **quiz_attempts ↔ user_answers**: One-to-Many
  - One attempt has many answers
  - Each answer belongs to one attempt

### Gamification

- **users ↔ badges**: Many-to-Many (via `user_badges`)
  - One user can earn multiple badges
  - One badge can be earned by multiple users
- **users ↔ xp_transactions**: One-to-Many
  - One user has many XP transactions
- **users ↔ coin_transactions**: One-to-Many
  - One user has many coin transactions
- **users ↔ leaderboards**: One-to-Many
  - One user can appear in multiple leaderboards
- **users ↔ daily_streaks**: One-to-One
  - Each user has one streak record

### Community

- **forum_categories ↔ posts**: One-to-Many
  - One category has many posts
  - Each post belongs to one category
- **users ↔ posts**: One-to-Many
  - One user can create many posts
  - Each post is created by one user
- **posts ↔ comments**: One-to-Many
  - One post has many comments
  - Each comment belongs to one post
- **comments ↔ comments** (self-referencing): One-to-Many
  - One comment can have many replies
  - Each reply has one parent comment
- **users ↔ post_votes ↔ posts**: Many-to-Many
  - One user can vote on many posts
  - One post can receive votes from many users
- **users ↔ comment_votes ↔ comments**: Many-to-Many
  - One user can vote on many comments
  - One comment can receive votes from many users

### Challenges

- **users ↔ challenges** (as challenger): One-to-Many
  - One user can create many challenges
- **users ↔ challenges** (as challenged): One-to-Many
  - One user can be challenged many times
- **quizzes ↔ challenges**: One-to-Many
  - One quiz can be used in many challenges

### System

- **users ↔ notifications**: One-to-Many
  - One user can receive many notifications
- **users ↔ course_reviews ↔ courses**: Many-to-Many
  - One user can review many courses
  - One course can be reviewed by many users

---

## Key Foreign Key Relationships

### users table is referenced by:

- `user_roles.user_id`
- `courses.instructor_id`
- `enrollments.user_id`
- `lesson_progress.user_id`
- `quiz_attempts.user_id`
- `user_badges.user_id`
- `xp_transactions.user_id`
- `coin_transactions.user_id`
- `leaderboards.user_id`
- `daily_streaks.user_id`
- `posts.user_id`
- `comments.user_id`
- `post_votes.user_id`
- `comment_votes.user_id`
- `challenges.challenger_id`
- `challenges.challenged_id`
- `challenges.winner_id`
- `notifications.user_id`
- `course_reviews.user_id`

### courses table is referenced by:

- `lessons.course_id`
- `enrollments.course_id`
- `quizzes.course_id`
- `posts.course_id`
- `course_reviews.course_id`
- `leaderboards.reference_id` (for course leaderboards)

### quizzes table is referenced by:

- `quiz_questions.quiz_id`
- `quiz_attempts.quiz_id`
- `challenges.quiz_id`

---

## Indexes for Performance

### Primary Indexes (Auto-created with PK):

- All `*_id` primary keys

### Secondary Indexes:

- `users`: username, email, account_status
- `courses`: title, difficulty_level, is_published
- `lessons`: (course_id, lesson_number)
- `enrollments`: (user_id, course_id)
- `lesson_progress`: (user_id, lesson_id)
- `quiz_attempts`: (user_id, quiz_id)
- `posts`: post_type, created_at
- `leaderboards`: (leaderboard_type, score)
- `notifications`: (user_id, is_read, created_at)

### Fulltext Indexes:

- `posts`: (title, content) - for search functionality

---

## Database Constraints

### Unique Constraints:

- `users`: username, email
- `roles`: role_name
- `categories`: category_name
- `badges`: badge_name
- `user_roles`: (user_id, role_id)
- `user_badges`: (user_id, badge_id)
- `enrollments`: (user_id, course_id)
- `lesson_progress`: (user_id, lesson_id)
- `course_reviews`: (user_id, course_id)
- `post_votes`: (user_id, post_id)
- `comment_votes`: (user_id, comment_id)
- `daily_streaks`: user_id

### Check Constraints:

- `course_reviews.rating`: Between 1 and 5

### Cascade Rules:

- Most foreign keys use `ON DELETE CASCADE`
- Some use `ON DELETE SET NULL` for preserving data integrity
