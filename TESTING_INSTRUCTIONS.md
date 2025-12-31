# Testing Instructions for Like & Comment System

## Prerequisites

1. **Restart Backend** - Stop and restart the backend server to create new database tables
2. **Clear Browser Cache** - Clear cache or use Incognito mode to load fresh CSS

## Test 1: One-Like-Per-User (Instagram Style)

### Steps:

1. Go to your profile page
2. Create a new post if you don't have any
3. Click the heart icon on a post

### Expected Results:

✅ **First Click (Like):**

- Heart icon turns **Instagram red (#ed4956)**
- Border turns red
- Like count increases by 1
- Database: One row added to `post_likes` table

✅ **Second Click (Unlike):**

- Heart icon returns to gray
- Border returns to default
- Like count decreases by 1
- Database: Row removed from `post_likes` table

✅ **Third Click (Like Again):**

- Same as first click
- User can toggle like/unlike infinitely
- **BUT can only have ONE like at a time**

### How to Verify Database:

```sql
-- Check post_likes table
SELECT * FROM post_likes WHERE post_id = 1;

-- Should show:
-- If liked: 1 row with your user_id
-- If unliked: 0 rows

-- Try to manually insert duplicate (should fail):
INSERT INTO post_likes (post_id, user_id, created_at)
VALUES (1, 1, NOW());
-- Second insert should give error: "Duplicate entry"
```

---

## Test 2: Comment System

### Steps to Test Comments:

1. Go to your profile page
2. Click the **comment icon** on any post
3. Comment section should **expand** below the post
4. Type a comment in the input box
5. Press **Enter** or click **Post**

### Expected Results:

✅ Comment appears immediately with:

- Your username
- Your profile picture (or avatar)
- Current timestamp
- Like button (0 likes initially)
- Reply button
- Delete button (since it's your comment)

✅ Post comment count increases by 1

### Test Comment Likes:

1. Click heart icon on your comment
2. Like count should increase
3. ⚠️ **Note:** Comment likes don't have one-per-user restriction yet
4. You can like multiple times (can be fixed if needed)

---

## Test 3: Reply System

### Steps:

1. Click **Reply** button under any comment
2. Reply input box appears below the comment
3. Type your reply
4. Press **Enter** or click **Reply**

### Expected Results:

✅ Reply appears:

- **Indented** to the right
- With a **left border** (visual thread)
- Under the parent comment
- With all same features (username, avatar, timestamp, like button)

✅ Replies are nested visually

---

## Test 4: Delete Comment

### Steps:

1. Find YOUR comment (not someone else's)
2. Click **Delete** button
3. Confirm if prompted

### Expected Results:

✅ Comment disappears immediately
✅ Post comment count decreases
✅ All replies to that comment also deleted
✅ Database: Comment and replies removed from `post_comments`

---

## Troubleshooting

### Issue: Comments Section Not Appearing

**Possible Causes:**

1. Backend not restarted (tables don't exist)
2. JavaScript error in console

**Fix:**

```bash
# Terminal 1: Restart backend
cd backend
.\start-backend.bat

# Wait for this message:
# "Started LearnMatrixApplication in X seconds"

# Terminal 2: Check frontend
cd frontend
npm run dev
```

**Check Browser Console:**

- Press F12 → Console tab
- Look for red errors
- Common error: "Failed to fetch" → Backend not running

---

### Issue: Likes Not Toggling

**Check:**

1. Open DevTools → Network tab
2. Click like button
3. Look for POST request to `/posts/{postId}/like`
4. Check response:
   ```json
   {
     "likes": 1,
     "liked": true
   }
   ```

**Backend Console:**

- Should see: `Hibernate: insert into post_likes`
- Or: `Hibernate: delete from post_likes`

---

### Issue: Like Button Not Turning Red

**Check CSS:**

1. Inspect the like button (right-click → Inspect)
2. Look for class `liked` on the button
3. Should see: `class="action-btn like-btn liked"`
4. CSS should apply `color: #ed4956`

**Force CSS Reload:**

- Ctrl+Shift+R (hard refresh)
- Or clear browser cache
- Or Incognito mode

---

### Issue: Multiple Likes from Same User

**This means database constraint didn't apply.**

**Check:**

1. Open MySQL/database tool
2. Check if `post_likes` table exists:

   ```sql
   SHOW TABLES LIKE 'post_likes';
   ```

3. Check unique constraint:

   ```sql
   SHOW CREATE TABLE post_likes;
   ```

   Should see: `UNIQUE KEY uk_post_user (post_id, user_id)`

4. If missing, backend didn't restart properly
5. Restart backend and check logs

---

## Verification Checklist

- [ ] Backend running on port 8080
- [ ] Frontend running on port 3001
- [ ] Database tables created (`post_likes`, `post_comments`)
- [ ] Can create posts
- [ ] Like button toggles (like/unlike)
- [ ] Like button turns Instagram red when liked
- [ ] Only ONE like per user in database
- [ ] Can open comment section
- [ ] Can post comments
- [ ] Comments appear with username and avatar
- [ ] Can reply to comments
- [ ] Replies appear indented
- [ ] Can like comments
- [ ] Can delete own comments
- [ ] Post comment count updates correctly

---

## Database Verification Queries

### Check if tables exist:

```sql
SHOW TABLES;
-- Should show: post_likes, post_comments
```

### Check post likes:

```sql
SELECT pl.*, u.username
FROM post_likes pl
JOIN users u ON pl.user_id = u.user_id
WHERE pl.post_id = 1;
```

### Check comments:

```sql
SELECT c.*, u.username
FROM post_comments c
JOIN users u ON c.user_id = u.user_id
WHERE c.post_id = 1
ORDER BY c.created_at DESC;
```

### Check replies:

```sql
SELECT c.*, u.username
FROM post_comments c
JOIN users u ON c.user_id = u.user_id
WHERE c.parent_comment_id IS NOT NULL
ORDER BY c.created_at ASC;
```

---

## Expected UI Behavior

### Like Button States:

**Unliked (Default):**

```
┌─────────────┐
│  ♡  0       │  ← Gray outline heart
└─────────────┘
```

**Liked (Instagram Style):**

```
┌─────────────┐
│  ♥  1       │  ← Red filled heart #ed4956
└─────────────┘
```

### Comment Section Layout:

```
Post Title
Post Content
[Tags]
────────────────────
♥ 5    💬 3        ← Like and Comment buttons
────────────────────
📝 Write a comment... [Post]    ← Comment input

👤 Username • 2 min ago         ← Comment
   This is a comment
   ♥ 2  Reply  Delete

   └─ 👤 Username2 • 1 min ago  ← Reply (indented)
      This is a reply
      ♥ 0

👤 Username3 • 5 min ago
   Another comment
   ♥ 1  Reply
```

---

## Success Criteria

✅ **Like System:** One user = One like (toggle on/off)
✅ **Visual Feedback:** Red button when liked
✅ **Comment System:** Can add, view, delete comments
✅ **Reply System:** Can reply to comments with nesting
✅ **Real-time Updates:** UI updates without page refresh
✅ **Database Persistence:** Data saved and loads on refresh

---

## Need Help?

If something doesn't work:

1. Check browser console (F12)
2. Check backend console logs
3. Check database tables exist
4. Try hard refresh (Ctrl+Shift+R)
5. Restart both frontend and backend
