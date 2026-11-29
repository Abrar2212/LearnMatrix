package com.learnmatrix.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Lob
    @Column(name = "profile_picture_url", columnDefinition = "LONGTEXT")
    private String profilePictureUrl;

    @Column(name = "bio", columnDefinition = "TEXT")
    private String bio;

    @Column(name = "title")
    private String title;

    @Column(name = "location")
    private String location;

    @Column(name = "company")
    private String company;

    @Column(name = "website")
    private String website;

    @Column(name = "phone")
    private String phone;

    @Column(name = "github")
    private String github;

    @Column(name = "linkedin")
    private String linkedin;

    @Column(name = "twitter")
    private String twitter;

    @Column(name = "facebook")
    private String facebook;

    @Lob
    @Column(name = "cover_photo_url", columnDefinition = "LONGTEXT")
    private String coverPhotoUrl;

    @Column(name = "skills")
    private String skills;

    @Column(name = "gender")
    private String gender; // "MALE" or "FEMALE"

    @Column(name = "total_xp")
    private Integer totalXp = 0;

    @Column(name = "score")
    private Integer score = 0;

    @Column(name = "total_coins")
    private Integer totalCoins = 0;

    @Column(name = "current_level")
    private Integer currentLevel = 1;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "is_contributor")
    private Boolean isContributor = false;

    @Column(name = "is_admin")
    private Boolean isAdmin = false;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"), inverseJoinColumns = @JoinColumn(name = "role_id"))
    private Set<Role> roles = new HashSet<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
