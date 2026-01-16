package com.learnmatrix.controller;

import com.learnmatrix.dto.ApiResponse;
import com.learnmatrix.dto.ProfileDTO;
import com.learnmatrix.service.ProfileService;
import com.learnmatrix.service.NotificationService;
import com.learnmatrix.repository.*;
import com.learnmatrix.entity.*;
import com.learnmatrix.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Collections;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final UserPostRepository userPostRepository;
    private final PostLikeRepository postLikeRepository;
    private final PostCommentRepository postCommentRepository;
    private final PostCommentLikeRepository postCommentLikeRepository;
    private final JwtTokenProvider jwtTokenProvider;

    // Get current user profile
    @GetMapping("/me")
    public ResponseEntity<ProfileDTO> getCurrentUserProfile(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        // Extract user ID from token
        Long userId = extractUserIdFromAuth(authHeader);

        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        try {
            ProfileDTO profile = profileService.getProfileById(userId);
            return ResponseEntity.ok(profile);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Get profile by user ID
    @GetMapping("/{userId}")
    public ResponseEntity<ProfileDTO> getProfile(@PathVariable Long userId) {
        try {
            ProfileDTO profile = profileService.getProfileById(userId);
            return ResponseEntity.ok(profile);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Update profile
    @PutMapping("/{userId}")
    public ResponseEntity<ProfileDTO> updateProfile(
            @PathVariable Long userId,
            @RequestBody ProfileDTO.ProfileUpdateRequest request) {
        try {
            System.out.println("=== CONTROLLER UPDATE REQUEST ===");
            System.out.println("User ID from path: " + userId);
            System.out.println("Request username: " + request.getUsername());
            System.out.println("Request firstName: " + request.getFirstName());
            System.out.println("Request lastName: " + request.getLastName());
            System.out.println("================================");

            ProfileDTO profile = profileService.updateProfile(userId, request);
            return ResponseEntity.ok(profile);
        } catch (RuntimeException e) {
            System.err.println("Update profile error: " + e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    // Upload avatar
    @PostMapping("/{userId}/avatar")
    public ResponseEntity<Map<String, String>> uploadAvatar(
            @PathVariable Long userId,
            @RequestParam("avatar") MultipartFile file) {
        try {
            // Convert file to Base64 data URL
            String base64 = java.util.Base64.getEncoder().encodeToString(file.getBytes());
            String contentType = file.getContentType() != null ? file.getContentType() : "image/png";
            String avatarUrl = "data:" + contentType + ";base64," + base64;

            profileService.updateAvatar(userId, avatarUrl);

            Map<String, String> response = new HashMap<>();
            response.put("avatarUrl", avatarUrl);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Upload cover photo
    @PostMapping("/{userId}/cover")
    public ResponseEntity<Map<String, String>> uploadCover(
            @PathVariable Long userId,
            @RequestParam("cover") MultipartFile file) {
        try {
            // Convert file to Base64 data URL
            String base64 = java.util.Base64.getEncoder().encodeToString(file.getBytes());
            String contentType = file.getContentType() != null ? file.getContentType() : "image/png";
            String coverUrl = "data:" + contentType + ";base64," + base64;

            profileService.updateCoverPhoto(userId, coverUrl);

            Map<String, String> response = new HashMap<>();
            response.put("coverUrl", coverUrl);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get all posts with pagination (Forum)
    @GetMapping("/forum/posts")
    public ResponseEntity<Map<String, Object>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long postId,
            @RequestParam(defaultValue = "newest") String sortBy,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        try {
            Long authenticatedUserId = null;
            if (authHeader != null) {
                authenticatedUserId = extractUserIdFromAuth(authHeader);
            }

            org.springframework.data.domain.Sort sort;
            if ("oldest".equals(sortBy)) {
                sort = org.springframework.data.domain.Sort.by("createdAt").ascending();
            } else if ("mostLiked".equals(sortBy)) {
                sort = org.springframework.data.domain.Sort.by("likes").descending();
            } else {
                sort = org.springframework.data.domain.Sort.by("createdAt").descending();
            }

            org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page,
                    size,
                    sort);
            org.springframework.data.domain.Page<UserPost> postsPage;

            if (postId != null) {
                // Find specific post
                Optional<UserPost> postOpt = userPostRepository.findById(postId);
                if (postOpt.isPresent()) {
                    postsPage = new org.springframework.data.domain.PageImpl<>(
                            Collections.singletonList(postOpt.get()),
                            pageable,
                            1);
                } else {
                    postsPage = org.springframework.data.domain.Page.empty(pageable);
                }
            } else if (search != null && !search.trim().isEmpty()) {
                String query = search.trim();
                // Search by username or full name
                List<User> foundUsers = userRepository.searchByUsernameOrFullName(query);
                if (foundUsers == null || foundUsers.isEmpty()) {
                    postsPage = org.springframework.data.domain.Page.empty(pageable);
                } else {
                    List<Long> userIds = foundUsers.stream()
                            .map(User::getUserId)
                            .filter(id -> id != null)
                            .collect(Collectors.toList());
                    if (userIds.isEmpty()) {
                        postsPage = org.springframework.data.domain.Page.empty(pageable);
                    } else {
                        postsPage = userPostRepository.findByUserIdIn(userIds, pageable);
                    }
                }
            } else {
                postsPage = userPostRepository.findAll(pageable);
            }

            final Long currentUserId = authenticatedUserId;

            List<Map<String, Object>> posts = postsPage.getContent().stream().map(post -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", String.valueOf(post.getPostId()));
                map.put("userId", String.valueOf(post.getUserId()));
                map.put("title", post.getTitle());
                map.put("content", post.getContent());
                map.put("tags", post.getTags() != null ? Arrays.asList(post.getTags().split(",")) : new ArrayList<>());
                map.put("imageUrl", post.getImageUrl());
                map.put("createdAt", post.getCreatedAt() != null ? post.getCreatedAt().toString() : null);
                map.put("updatedAt", post.getUpdatedAt() != null ? post.getUpdatedAt().toString() : null);
                map.put("likes", post.getLikes());

                long totalComments = postCommentRepository.countByPostId(post.getPostId());
                map.put("comments", totalComments);

                // Get user info for the post
                Optional<User> postUser = userRepository.findById(post.getUserId());
                if (postUser.isPresent()) {
                    User user = postUser.get();
                    String displayName = user.getUsername();
                    if (displayName == null || displayName.trim().isEmpty()) {
                        displayName = user.getFullName();
                    }
                    if (displayName == null || displayName.trim().isEmpty()) {
                        displayName = "User " + post.getUserId();
                    }
                    map.put("username", displayName);
                    map.put("profilePictureUrl", user.getProfilePictureUrl());
                } else {
                    map.put("username", "User " + post.getUserId());
                    map.put("profilePictureUrl", null);
                }

                // Check if current user liked this post
                if (currentUserId != null) {
                    map.put("liked", postLikeRepository.existsByPostIdAndUserId(post.getPostId(), currentUserId));
                } else {
                    map.put("liked", false);
                }

                return map;
            }).collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("posts", posts);
            response.put("currentPage", postsPage.getNumber());
            response.put("totalPages", postsPage.getTotalPages());
            response.put("totalElements", postsPage.getTotalElements());
            response.put("size", postsPage.getSize());
            response.put("hasNext", postsPage.hasNext());
            response.put("hasPrevious", postsPage.hasPrevious());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("posts", new ArrayList<>());
            errorResponse.put("currentPage", 0);
            errorResponse.put("totalPages", 0);
            errorResponse.put("totalElements", 0);
            errorResponse.put("size", size);
            errorResponse.put("hasNext", false);
            errorResponse.put("hasPrevious", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    // Get user posts
    @GetMapping("/{userId}/posts")
    public ResponseEntity<List<Map<String, Object>>> getUserPosts(
            @PathVariable Long userId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Long authenticatedUserId = null;
        if (authHeader != null) {
            authenticatedUserId = extractUserIdFromAuth(authHeader);
        }

        List<UserPost> posts = userPostRepository.findByUserIdOrderByCreatedAtDesc(userId);
        final Long currentUserId = authenticatedUserId;

        List<Map<String, Object>> result = posts.stream().map(post -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", String.valueOf(post.getPostId()));
            map.put("userId", String.valueOf(post.getUserId()));
            map.put("title", post.getTitle());
            map.put("content", post.getContent());
            map.put("tags", post.getTags() != null ? Arrays.asList(post.getTags().split(",")) : new ArrayList<>());
            map.put("imageUrl", post.getImageUrl());
            map.put("createdAt", post.getCreatedAt() != null ? post.getCreatedAt().toString() : null);
            map.put("updatedAt", post.getUpdatedAt() != null ? post.getUpdatedAt().toString() : null);
            map.put("likes", post.getLikes());
            // Use total comments (including replies) from post_comment table so UI shows
            // full count
            long totalComments = postCommentRepository.countByPostId(post.getPostId());
            map.put("comments", totalComments);

            // Get user info for the post
            Optional<User> postUser = userRepository.findById(post.getUserId());
            if (postUser.isPresent()) {
                User user = postUser.get();
                // Use username, fallback to fullName, then to "User {id}"
                String displayName = user.getUsername();
                if (displayName == null || displayName.trim().isEmpty()) {
                    displayName = user.getFullName();
                }
                if (displayName == null || displayName.trim().isEmpty()) {
                    displayName = "User " + post.getUserId();
                }
                map.put("username", displayName);
                map.put("profilePictureUrl", user.getProfilePictureUrl());
            } else {
                map.put("username", "User " + post.getUserId());
                map.put("profilePictureUrl", null);
            }

            // Check if current user liked this post
            if (currentUserId != null) {
                map.put("liked", postLikeRepository.existsByPostIdAndUserId(post.getPostId(), currentUserId));
            } else {
                map.put("liked", false);
            }

            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    // Create post
    @PostMapping("/{userId}/posts")
    public ResponseEntity<Map<String, Object>> createPost(
            @PathVariable Long userId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, Object> postData) {
        try {
            // Extract actual user ID from JWT token for security
            Long loggedInUserId = extractUserIdFromAuth(authHeader);
            if (loggedInUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            // Use logged-in user's ID, not the path parameter
            UserPost post = new UserPost();
            post.setUserId(loggedInUserId);
            post.setTitle((String) postData.get("title"));
            post.setContent((String) postData.get("content"));

            // Handle tags - can be a list or comma-separated string
            Object tagsObj = postData.get("tags");
            if (tagsObj instanceof List) {
                post.setTags(String.join(",", (List<String>) tagsObj));
            } else if (tagsObj instanceof String) {
                post.setTags((String) tagsObj);
            }

            // Handle image URL if provided
            if (postData.containsKey("imageUrl")) {
                post.setImageUrl((String) postData.get("imageUrl"));
            }

            UserPost saved = userPostRepository.save(post);

            // Fetch username from User table
            Optional<User> userOpt = userRepository.findById(saved.getUserId());
            String displayName = "User " + saved.getUserId();
            String profilePictureUrl = null;

            if (userOpt.isPresent()) {
                User user = userOpt.get();
                displayName = user.getUsername();
                if (displayName == null || displayName.trim().isEmpty()) {
                    displayName = user.getFullName();
                }
                if (displayName == null || displayName.trim().isEmpty()) {
                    displayName = "User " + saved.getUserId();
                }
                profilePictureUrl = user.getProfilePictureUrl();
            }

            Map<String, Object> response = new HashMap<>();
            response.put("id", String.valueOf(saved.getPostId()));
            response.put("userId", String.valueOf(saved.getUserId()));
            response.put("username", displayName);
            response.put("profilePictureUrl", profilePictureUrl);
            response.put("title", saved.getTitle());
            response.put("content", saved.getContent());
            response.put("tags",
                    saved.getTags() != null ? Arrays.asList(saved.getTags().split(",")) : new ArrayList<>());
            response.put("imageUrl", saved.getImageUrl());
            response.put("createdAt", saved.getCreatedAt().toString());
            response.put("updatedAt", saved.getUpdatedAt().toString());
            response.put("likes", saved.getLikes());
            response.put("comments", saved.getComments());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Upload images for post
    @PostMapping("/{userId}/posts/upload-images")
    public ResponseEntity<Map<String, Object>> uploadPostImages(
            @PathVariable Long userId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam("images") MultipartFile[] files) {
        try {
            // Extract actual user ID from JWT token for security
            Long loggedInUserId = extractUserIdFromAuth(authHeader);
            if (loggedInUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            List<String> imageUrls = new ArrayList<>();
            for (MultipartFile file : files) {
                if (file.isEmpty())
                    continue;

                // Convert to base64 data URL
                String base64 = java.util.Base64.getEncoder().encodeToString(file.getBytes());
                String contentType = file.getContentType() != null ? file.getContentType() : "image/png";
                String imageUrl = "data:" + contentType + ";base64," + base64;
                imageUrls.add(imageUrl);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("imageUrls", imageUrls);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete post
    @DeleteMapping("/{userId}/posts/{postId}")
    public ResponseEntity<Void> deletePost(
            @PathVariable Long userId,
            @PathVariable Long postId) {
        try {
            userPostRepository.deleteById(postId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Like post
    @PostMapping("/{userId}/posts/{postId}/like")
    @Transactional
    public ResponseEntity<Map<String, Object>> likePost(
            @PathVariable Long userId,
            @PathVariable Long postId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            System.out.println("=== Like Post Request ===");
            System.out.println("Path userId: " + userId);
            System.out.println("postId: " + postId);
            System.out.println("Auth header present: " + (authHeader != null));
            if (authHeader != null) {
                System.out.println("Auth header starts with Bearer: " + authHeader.startsWith("Bearer "));
            }

            Long authenticatedUserId = extractUserIdFromAuth(authHeader);
            System.out.println("Extracted userId: " + authenticatedUserId);

            if (authenticatedUserId == null) {
                System.err.println("ERROR: Authentication failed - no user ID extracted");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            UserPost post = userPostRepository.findById(postId)
                    .orElseThrow(() -> new RuntimeException("Post not found"));
            // Toggle like: if liked -> unlike (delete PostLike), otherwise create PostLike
            boolean likedNow;
            Optional<com.learnmatrix.entity.PostLike> existing = postLikeRepository.findByPostIdAndUserId(postId,
                    authenticatedUserId);
            if (existing.isPresent()) {
                // currently liked -> unlike
                postLikeRepository.deleteByPostIdAndUserId(postId, authenticatedUserId);
                post.setLikes(Math.max(0, post.getLikes() - 1));
                likedNow = false;
            } else {
                // not liked -> like
                PostLike like = new PostLike();
                like.setPostId(postId);
                like.setUserId(authenticatedUserId);
                like.setCreatedAt(LocalDateTime.now());
                postLikeRepository.save(like);
                post.setLikes(post.getLikes() + 1);
                likedNow = true;

                // Create notification for post owner
                Optional<User> likerOpt = userRepository.findById(authenticatedUserId);
                String likerName = likerOpt.map(User::getUsername).orElse("Someone");
                notificationService.createNotification(
                        post.getUserId(),
                        authenticatedUserId,
                        Notification.NotificationType.POST_LIKE,
                        "POST",
                        postId,
                        likerName + " liked your post");
            }

            UserPost updated = userPostRepository.save(post);

            Map<String, Object> response = new HashMap<>();
            response.put("likes", updated.getLikes());
            response.put("liked", likedNow);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Create comment
    @PostMapping("/{userId}/posts/{postId}/comments")
    @Transactional
    public ResponseEntity<Map<String, Object>> createComment(
            @PathVariable Long userId,
            @PathVariable Long postId,
            @RequestBody Map<String, Object> commentData,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long authenticatedUserId = extractUserIdFromAuth(authHeader);
            if (authenticatedUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            UserPost post = userPostRepository.findById(postId)
                    .orElseThrow(() -> new RuntimeException("Post not found"));

            PostComment comment = new PostComment();
            comment.setPostId(postId);
            comment.setUserId(authenticatedUserId);
            comment.setContent((String) commentData.get("content"));
            comment.setCreatedAt(LocalDateTime.now());
            comment.setUpdatedAt(LocalDateTime.now());

            PostComment saved = postCommentRepository.save(comment);

            // Increment post comment count
            post.setComments(post.getComments() + 1);
            userPostRepository.save(post);

            // Create notification for post owner
            Optional<User> commenterOpt = userRepository.findById(authenticatedUserId);
            String commenterName = commenterOpt.map(User::getUsername).orElse("Someone");
            notificationService.createNotification(
                    post.getUserId(),
                    authenticatedUserId,
                    Notification.NotificationType.POST_COMMENT,
                    "POST",
                    postId,
                    commenterName + " commented on your post");

            // Get user info for response
            Optional<User> userOpt = userRepository.findById(authenticatedUserId);

            Map<String, Object> response = new HashMap<>();
            response.put("id", saved.getCommentId());
            response.put("postId", saved.getPostId());
            response.put("userId", saved.getUserId());
            response.put("content", saved.getContent());
            response.put("likes", saved.getLikes());
            response.put("createdAt", saved.getCreatedAt().toString());
            response.put("updatedAt", saved.getUpdatedAt().toString());

            if (userOpt.isPresent()) {
                User user = userOpt.get();
                response.put("username", user.getUsername());
                response.put("profilePicture", user.getProfilePictureUrl());
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get comments for a post
    @GetMapping("/{userId}/posts/{postId}/comments")
    public ResponseEntity<List<Map<String, Object>>> getComments(
            @PathVariable Long userId,
            @PathVariable Long postId) {
        try {
            List<PostComment> comments = postCommentRepository.findByPostIdOrderByCreatedAtDesc(postId);

            List<Map<String, Object>> result = comments.stream()
                    .filter(comment -> comment.getParentCommentId() == null) // Only top-level comments
                    .map(comment -> buildCommentResponse(comment))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Create reply to a comment
    @PostMapping("/{userId}/posts/{postId}/comments/{commentId}/reply")
    @Transactional
    public ResponseEntity<Map<String, Object>> createReply(
            @PathVariable Long userId,
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @RequestBody Map<String, Object> replyData,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long authenticatedUserId = extractUserIdFromAuth(authHeader);
            if (authenticatedUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            PostComment parentComment = postCommentRepository.findById(commentId)
                    .orElseThrow(() -> new RuntimeException("Parent comment not found"));

            PostComment reply = new PostComment();
            reply.setPostId(postId);
            reply.setUserId(authenticatedUserId);
            reply.setContent((String) replyData.get("content"));
            reply.setParentCommentId(commentId);
            reply.setCreatedAt(LocalDateTime.now());
            reply.setUpdatedAt(LocalDateTime.now());

            PostComment saved = postCommentRepository.save(reply);

            // Increment post comment count
            UserPost post = userPostRepository.findById(postId)
                    .orElseThrow(() -> new RuntimeException("Post not found"));
            post.setComments(post.getComments() + 1);
            userPostRepository.save(post);

            // Create notification for parent comment owner (reuse already fetched
            // parentComment)
            Optional<User> replierOpt = userRepository.findById(authenticatedUserId);
            String replierName = replierOpt.map(User::getUsername).orElse("Someone");
            notificationService.createNotification(
                    parentComment.getUserId(),
                    authenticatedUserId,
                    Notification.NotificationType.COMMENT_REPLY,
                    "COMMENT",
                    commentId,
                    replierName + " replied to your comment");

            // Get user info for response
            Optional<User> userOpt = userRepository.findById(authenticatedUserId);

            Map<String, Object> response = new HashMap<>();
            response.put("id", saved.getCommentId());
            response.put("postId", saved.getPostId());
            response.put("userId", saved.getUserId());
            response.put("content", saved.getContent());
            response.put("parentCommentId", saved.getParentCommentId());
            response.put("likes", saved.getLikes());
            response.put("createdAt", saved.getCreatedAt().toString());
            response.put("updatedAt", saved.getUpdatedAt().toString());

            if (userOpt.isPresent()) {
                User user = userOpt.get();
                response.put("username", user.getUsername());
                response.put("profilePicture", user.getProfilePictureUrl());
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Like a comment
    @PostMapping("/{userId}/posts/{postId}/comments/{commentId}/like")
    @Transactional
    public ResponseEntity<Map<String, Object>> likeComment(
            @PathVariable Long userId,
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long authenticatedUserId = extractUserIdFromAuth(authHeader);
            if (authenticatedUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            PostComment comment = postCommentRepository.findById(commentId)
                    .orElseThrow(() -> new RuntimeException("Comment not found"));

            // Use comment_likes.status to toggle like state per user (1 = active/liked, 0 =
            // inactive)
            Optional<com.learnmatrix.entity.PostCommentLike> existingLikeOpt = postCommentLikeRepository
                    .findByCommentIdAndUserId(commentId, authenticatedUserId);

            if (existingLikeOpt.isPresent()) {
                com.learnmatrix.entity.PostCommentLike like = existingLikeOpt.get();
                Integer status = like.getStatus() != null ? like.getStatus() : 1;
                if (status == 1) {
                    // currently liked -> unlike
                    like.setStatus(0);
                    comment.setLikes(Math.max(0, comment.getLikes() - 1));
                } else {
                    // currently unliked -> like
                    like.setStatus(1);
                    comment.setLikes(comment.getLikes() + 1);
                }
                postCommentLikeRepository.save(like);
            } else {
                // no record yet -> create as liked
                com.learnmatrix.entity.PostCommentLike like = new com.learnmatrix.entity.PostCommentLike();
                like.setCommentId(commentId);
                like.setUserId(authenticatedUserId);
                like.setStatus(1);
                like.setCreatedAt(java.time.LocalDateTime.now());
                postCommentLikeRepository.save(like);
                comment.setLikes(comment.getLikes() + 1);

                // Create notification for comment owner
                Optional<User> commentLikerOpt = userRepository.findById(authenticatedUserId);
                String commentLikerName = commentLikerOpt.map(User::getUsername).orElse("Someone");
                notificationService.createNotification(
                        comment.getUserId(),
                        authenticatedUserId,
                        Notification.NotificationType.COMMENT_LIKE,
                        "POST", // Use POST so frontend knows to navigate to post
                        postId, // Use postId so frontend can deep link
                        commentLikerName + " liked your comment");
            }

            PostComment updated = postCommentRepository.save(comment);

            Map<String, Object> response = new HashMap<>();
            response.put("likes", updated.getLikes());
            // determine final liked state
            boolean liked = postCommentLikeRepository.findByCommentIdAndUserId(commentId, authenticatedUserId)
                    .map(l -> l.getStatus() != null && l.getStatus() == 1)
                    .orElse(false);
            response.put("liked", liked);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete comment
    @DeleteMapping("/{userId}/posts/{postId}/comments/{commentId}")
    @Transactional
    public ResponseEntity<Map<String, Object>> deleteComment(
            @PathVariable Long userId,
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @RequestHeader("Authorization") String authHeader) {
        try {
            Long authenticatedUserId = extractUserIdFromAuth(authHeader);
            if (authenticatedUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            PostComment comment = postCommentRepository.findById(commentId)
                    .orElseThrow(() -> new RuntimeException("Comment not found"));

            // Only allow user to delete their own comments
            if (!comment.getUserId().equals(authenticatedUserId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            // Delete all replies first
            List<PostComment> replies = postCommentRepository.findByParentCommentIdOrderByCreatedAtAsc(commentId);
            postCommentRepository.deleteAll(replies);

            // Delete the comment
            postCommentRepository.delete(comment);

            // Decrement post comment count
            UserPost post = userPostRepository.findById(postId).orElse(null);
            if (post != null) {
                post.setComments(Math.max(0, post.getComments() - (1 + replies.size())));
                userPostRepository.save(post);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("comments", post != null ? post.getComments() : 0);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Helper method to build comment response with replies
    private Map<String, Object> buildCommentResponse(PostComment comment) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", comment.getCommentId());
        map.put("postId", comment.getPostId());
        map.put("userId", comment.getUserId());
        map.put("content", comment.getContent());
        map.put("likes", comment.getLikes());
        map.put("createdAt", comment.getCreatedAt().toString());
        map.put("updatedAt", comment.getUpdatedAt().toString());

        // Get user info
        Optional<User> userOpt = userRepository.findById(comment.getUserId());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            map.put("username", user.getUsername());
            map.put("profilePicture", user.getProfilePictureUrl());
        }

        // Get replies
        List<PostComment> replies = postCommentRepository
                .findByParentCommentIdOrderByCreatedAtAsc(comment.getCommentId());
        List<Map<String, Object>> replyMaps = replies.stream().map(reply -> {
            Map<String, Object> replyMap = new HashMap<>();
            replyMap.put("id", reply.getCommentId());
            replyMap.put("postId", reply.getPostId());
            replyMap.put("userId", reply.getUserId());
            replyMap.put("content", reply.getContent());
            replyMap.put("parentCommentId", reply.getParentCommentId());
            replyMap.put("likes", reply.getLikes());
            replyMap.put("createdAt", reply.getCreatedAt().toString());
            replyMap.put("updatedAt", reply.getUpdatedAt().toString());

            // Get reply user info
            Optional<User> replyUserOpt = userRepository.findById(reply.getUserId());
            if (replyUserOpt.isPresent()) {
                User replyUser = replyUserOpt.get();
                replyMap.put("username", replyUser.getUsername());
                replyMap.put("profilePicture", replyUser.getProfilePictureUrl());
            }

            return replyMap;
        }).collect(Collectors.toList());

        map.put("replies", replyMaps);

        return map;
    }

    // Check username availability
    @GetMapping("/check-username")
    public ResponseEntity<Map<String, Object>> checkUsername(
            @RequestParam String username,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Map<String, Object> response = new HashMap<>();

            // Get current user ID if authenticated
            Long currentUserId = null;
            if (authHeader != null) {
                currentUserId = extractUserIdFromAuth(authHeader);
            }

            // Check if username exists
            Optional<User> existingUser = userRepository.findByUsername(username);

            if (existingUser.isPresent()) {
                // If it's the current user's username, it's available (they're keeping it)
                if (currentUserId != null && existingUser.get().getUserId().equals(currentUserId)) {
                    response.put("available", true);
                    response.put("message", "This is your current username");
                } else {
                    response.put("available", false);
                    response.put("message", "Username already taken");
                }
            } else {
                response.put("available", true);
                response.put("message", "Username is available");
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    private Long extractUserIdFromAuth(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.err.println("Invalid auth header: " + (authHeader == null ? "null" : "doesn't start with Bearer"));
            return null;
        }

        // Extract token
        String token = authHeader.substring(7);
        System.out.println("Token extracted (first 20 chars): " + token.substring(0, Math.min(20, token.length())));

        // First try: dummy token format "dummy-jwt-token-{userId}"
        if (token.startsWith("dummy-jwt-token-")) {
            try {
                Long userId = Long.parseLong(token.replace("dummy-jwt-token-", ""));
                System.out.println("Dummy token userId: " + userId);
                return userId;
            } catch (NumberFormatException e) {
                // Continue to try JWT parsing
            }
        }

        // Second try: Real JWT token - extract username and find user
        try {
            boolean isValid = jwtTokenProvider.validateToken(token);
            System.out.println("Token validation result: " + isValid);

            if (isValid) {
                String username = jwtTokenProvider.getUsernameFromToken(token);
                System.out.println("Username from token: " + username);

                Optional<User> user = userRepository.findByUsername(username);
                if (user.isPresent()) {
                    System.out.println("User found: " + user.get().getUserId());
                    return user.get().getUserId();
                } else {
                    System.err.println("User not found for username: " + username);
                }
            }
        } catch (Exception e) {
            System.err.println("Token validation exception: " + e.getMessage());
            e.printStackTrace();
        }

        return null;
    }
}
