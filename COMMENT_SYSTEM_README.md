# Comment System Implementation

## Overview

Implemented a complete comment system with like restrictions and reply functionality for the profile posts section.

## Features Implemented

### 1. One-Like-Per-User Restriction

- Created `PostLike` entity with unique constraint on `(post_id, user_id)`
- Database automatically prevents duplicate likes
- Like endpoint now toggles between like/unlike
- Frontend shows liked status with visual feedback

### 2. Comment System

- Create comments on posts
- View all comments with user info and timestamps
- Delete own comments
- Like comments (with counter)
- Real-time updates in UI

### 3. Reply System

- Reply to any comment
- Nested reply display (indented with border)
- Replies show under parent comment
- Support for reply chains

## Backend Changes

### New Entities

**PostLike.java**

```java
- likeId (PK)
- postId
- userId
- createdAt
- Unique constraint on (post_id, user_id)
```

**PostComment.java**

```java
- commentId (PK)
- postId
- userId
- content
- likes
- parentCommentId (nullable, for replies)
- createdAt
- updatedAt
```

### New Repositories

**PostLikeRepository.java**

- `existsByPostIdAndUserId()` - Check if user liked post
- `countByPostId()` - Get total likes
- `deleteByPostIdAndUserId()` - Remove like
- `findByPostIdAndUserId()` - Find specific like

**PostCommentRepository.java**

- `findByPostIdOrderByCreatedAtDesc()` - Get all comments for post
- `findByParentCommentIdOrderByCreatedAtAsc()` - Get replies for comment
- `countByPostId()` - Count comments

### Updated Endpoints

**ProfileController.java**

#### Modified Endpoints:

- `GET /api/profile/{userId}/posts` - Now includes `liked` field for each post
- `POST /api/profile/{userId}/posts/{postId}/like` - Toggle like/unlike, returns `{ likes, liked }`

#### New Endpoints:

- `POST /api/profile/{userId}/posts/{postId}/comments` - Create comment
- `GET /api/profile/{userId}/posts/{postId}/comments` - Get all comments with replies
- `POST /api/profile/{userId}/posts/{postId}/comments/{commentId}/reply` - Reply to comment
- `POST /api/profile/{userId}/posts/{postId}/comments/{commentId}/like` - Like comment
- `DELETE /api/profile/{userId}/posts/{postId}/comments/{commentId}` - Delete comment

## Frontend Changes

### Updated Services

**profileService.ts**

- Added `PostComment` interface
- Updated `ProfilePost` to include `liked?: boolean`
- New methods:
  - `likePost()` - Returns `{ likes, liked }`
  - `getComments()`
  - `createComment()`
  - `createReply()`
  - `likeComment()`
  - `deleteComment()`

### Updated Components

**Profile.tsx**

- New state for comment management:

  - `activeCommentPostId` - Tracks which post's comments are visible
  - `comments` - Stores comments by post ID
  - `newComment` - Comment input values
  - `replyTo` - Tracks which comment is being replied to
  - `newReply` - Reply input values

- New handlers:

  - `handleCommentClick()` - Toggle comment section
  - `handleSubmitComment()` - Post new comment
  - `handleSubmitReply()` - Post reply
  - `handleLikeComment()` - Like/update comment
  - `handleDeleteComment()` - Remove comment

- UI Features:
  - Comment input with Enter key support
  - Comment list with user avatars
  - Reply button and nested reply form
  - Like button for comments
  - Delete button (only for own comments)
  - Threaded reply display

**Profile.css**

- New styles for comment UI:
  - `.comments-section` - Container styling
  - `.comment-item` - Individual comment card
  - `.comment-header` - User info display
  - `.comment-avatar` - User profile picture
  - `.comment-actions` - Action buttons
  - `.replies-list` - Nested reply container
  - `.reply-item` - Individual reply styling
  - `.action-btn.liked` - Liked state styling
  - `.action-btn.comment-btn.active` - Active comment section indicator

## How to Use

### Liking a Post

1. Click the heart icon on any post
2. First click: Adds like (button turns red)
3. Second click: Removes like (button returns to normal)
4. Like count updates in real-time

### Commenting

1. Click the comment icon to open comment section
2. Type in the comment input box
3. Press Enter or click "Post" to submit
4. Your comment appears immediately with your username and profile picture

### Replying to Comments

1. Click "Reply" button under any comment
2. Reply input appears below the comment
3. Type your reply and press Enter or click "Reply"
4. Reply appears nested under the parent comment
5. Click "Cancel" to close reply input

### Liking Comments

1. Click the heart icon on any comment or reply
2. Like count increments
3. Can like multiple times (no restriction yet - can be added if needed)

### Deleting Comments

1. Your comments show a "Delete" button
2. Click to remove the comment
3. All replies to that comment are also deleted
4. Post comment count updates automatically

## Database Changes

Hibernate will auto-create these tables on backend startup:

### post_likes

```sql
CREATE TABLE post_likes (
  like_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  post_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  created_at DATETIME,
  UNIQUE KEY uk_post_user (post_id, user_id)
);
```

### post_comments

```sql
CREATE TABLE post_comments (
  comment_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  post_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  parent_comment_id BIGINT,
  content TEXT NOT NULL,
  likes INT DEFAULT 0,
  created_at DATETIME,
  updated_at DATETIME
);
```

## Testing the Features

1. **Test Post Creation:**

   - Verify posts still save to database correctly
   - Check that like/comment counts initialize to 0

2. **Test One-Like-Per-User:**

   - Like a post, verify counter increases
   - Like same post again, verify counter decreases (unlike)
   - Check database: Should see one row in post_likes when liked, zero when unliked

3. **Test Comments:**

   - Add a comment, verify it appears immediately
   - Check database: Should see row in post_comments
   - Refresh page, verify comment persists

4. **Test Replies:**

   - Reply to a comment
   - Verify reply appears indented below parent
   - Check database: reply should have parent_comment_id set

5. **Test Comment Likes:**

   - Like a comment, verify counter increases
   - Unlike feature not yet implemented (can add if needed)

6. **Test Comment Deletion:**
   - Delete your own comment
   - Verify it disappears from UI
   - Verify post comment count decreases

## Security Notes

- All comment/like endpoints require authentication
- Users can only delete their own comments
- JWT token validation ensures user identity
- Database constraints prevent duplicate likes

## Future Enhancements

Possible improvements:

1. Add one-like-per-user for comments (similar to posts)
2. Add edit functionality for comments
3. Add pagination for comments (load more)
4. Add real-time updates using WebSocket
5. Add comment notifications
6. Add rich text support (markdown)
7. Add mention system (@username)
8. Add image attachments to comments

## Troubleshooting

**Issue: Posts not saving**

- Check backend console for errors
- Verify database connection
- Check if user_posts table exists
- Verify Authorization header is sent

**Issue: Comments not appearing**

- Open browser DevTools Network tab
- Check if API call to GET /comments succeeds
- Verify response data structure
- Check console for JavaScript errors

**Issue: Likes not working**

- Check if PostLike entity is created (check database)
- Verify unique constraint exists
- Check backend logs for SQL errors
- Verify userId is correctly extracted from JWT

**Issue: Replies not nested**

- Check if parentCommentId is set in database
- Verify buildCommentResponse includes replies
- Check CSS for .replies-list styling
