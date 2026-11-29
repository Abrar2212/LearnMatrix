package com.learnmatrix.dto;

import com.learnmatrix.entity.UserFriend.FriendshipStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FriendDTO {
    private Long friendshipId;
    private Long userId;
    private String username;
    private String fullName;
    private String email;
    private String profilePictureUrl;
    private String coverPhotoUrl;
    private String bio;
    private String title;
    private FriendshipStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isRequester; // true if current user sent the request
    private Integer score;
}
