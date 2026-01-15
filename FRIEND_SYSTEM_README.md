# Friend System - LearnMatrix

## Overview

Complete friend management system with real-time notifications and comprehensive friendship controls.

## Features

### ✅ Core Functionality

- **Send Friend Requests** - Send requests to other users
- **Accept/Reject Requests** - Manage incoming friend requests
- **Remove Friends** - Unfriend users
- **Cancel Requests** - Cancel pending sent requests
- **Block Users** - Block unwanted users
- **Friend List** - View all accepted friends
- **Pending Requests** - View received and sent pending requests
- **Notifications** - Real-time friend activity notifications with badge counter

### 🎯 Components

#### Backend (Java Spring Boot)

- `UserFriend.java` - Friendship entity
- `FriendNotification.java` - Notification entity
- `UserFriendRepository.java` - Database queries
- `FriendNotificationRepository.java` - Notification queries
- `FriendService.java` - Business logic
- `FriendController.java` - REST API endpoints

#### Frontend (React + TypeScript)

- `friendService.ts` - API communication service
- `FriendList.tsx` - Main friends management page
- `AddFriendButton.tsx` - Dynamic friend action button
- `FriendNotifications.tsx` - Notification dropdown component

## API Endpoints

### Friend Management

- `POST /api/friends/request` - Send friend request
- `PUT /api/friends/accept/{friendshipId}` - Accept request
- `PUT /api/friends/reject/{friendshipId}` - Reject request
- `DELETE /api/friends/{friendshipId}` - Remove friend/cancel request
- `POST /api/friends/block/{friendId}` - Block user

### Friend Queries

- `GET /api/friends` - Get all friends
- `GET /api/friends/requests/received` - Get pending requests received
- `GET /api/friends/requests/sent` - Get pending requests sent
- `GET /api/friends/count` - Get friend count
- `GET /api/friends/status/{friendId}` - Check friendship status

### Notifications

- `GET /api/friends/notifications` - Get all notifications
- `GET /api/friends/notifications/unread` - Get unread notifications
- `GET /api/friends/notifications/unread/count` - Get unread count
- `PUT /api/friends/notifications/{notificationId}/read` - Mark as read
- `PUT /api/friends/notifications/read-all` - Mark all as read

## Database Tables

### user_friends

```sql
- friendship_id (PK)
- user_id (FK)
- friend_id (FK)
- status (PENDING, ACCEPTED, REJECTED, BLOCKED)
- created_at
- updated_at
- action_user_id (FK)
```

### friend_notifications

```sql
- notification_id (PK)
- friendship_id (FK)
- recipient_id (FK)
- sender_id (FK)
- notification_type (FRIEND_REQUEST, FRIEND_ACCEPTED, FRIEND_REJECTED)
- is_read
- created_at
```

## Usage

### In Navbar

The notification bell appears in the navbar with a badge showing unread count:

```tsx
import FriendNotifications from "../components/friends/FriendNotifications";
<FriendNotifications />;
```

### In User Profiles

Add friend button appears on other users' profiles:

```tsx
import AddFriendButton from "../components/friends/AddFriendButton";
<AddFriendButton userId={profileUserId} onStatusChange={refresh} />;
```

### Friends Page

Access via `/friends` route to manage all friendships:

- View all friends
- Accept/reject pending requests
- Cancel sent requests

## Friendship States

- **NONE** - No relationship
- **FRIENDS** - Accepted friendship
- **PENDING_SENT** - Request sent, awaiting response
- **PENDING_RECEIVED** - Request received, needs action
- **BLOCKED** - User blocked
- **REJECTED** - Request was rejected

## Notes

- Notifications auto-refresh every 30 seconds
- Friendship is bidirectional (both users see each other as friends)
- Blocking prevents all friend interactions
- All notifications support mark as read functionality
- Friend count displayed in profile stats
