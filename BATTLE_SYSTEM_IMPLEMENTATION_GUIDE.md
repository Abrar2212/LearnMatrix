# Battle System Implementation Guide

## Overview

This guide will help you implement a complete battle system with two modes:

1. **Self Battle** - Solo challenge against time
2. **Friend Battle** - Challenge a friend

## Step 1: Database Setup

Add these tables to your database:

```sql
-- Battles table
CREATE TABLE battles (
    battle_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    challenger_id BIGINT NOT NULL,
    opponent_id BIGINT,
    problem_id BIGINT NOT NULL,
    battle_type ENUM('SELF', 'FRIEND') NOT NULL,
    status ENUM('PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
    time_limit INT, -- in minutes
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    winner_id BIGINT,
    challenger_xp_earned INT DEFAULT 0,
    opponent_xp_earned INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (challenger_id) REFERENCES users(user_id),
    FOREIGN KEY (opponent_id) REFERENCES users(user_id),
    FOREIGN KEY (problem_id) REFERENCES problems(problem_id),
    FOREIGN KEY (winner_id) REFERENCES users(user_id)
);

-- Battle submissions
CREATE TABLE battle_submissions (
    submission_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    battle_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    problem_id BIGINT NOT NULL,
    language_id INT NOT NULL,
    source_code TEXT NOT NULL,
    status VARCHAR(50),
    score DECIMAL(5,2),
    execution_time INT,
    memory_used INT,
    test_cases_passed INT,
    total_test_cases INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (battle_id) REFERENCES battles(battle_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (problem_id) REFERENCES problems(problem_id)
);

-- Battle invitations
CREATE TABLE battle_invitations (
    invitation_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    battle_id BIGINT NOT NULL,
    inviter_id BIGINT NOT NULL,
    invitee_id BIGINT NOT NULL,
    status ENUM('PENDING', 'ACCEPTED', 'REJECTED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP,
    FOREIGN KEY (battle_id) REFERENCES battles(battle_id),
    FOREIGN KEY (inviter_id) REFERENCES users(user_id),
    FOREIGN KEY (invitee_id) REFERENCES users(user_id)
);
```

## Implementation Instructions

I'll now create all the necessary files for you. The system will include:

### Backend (Java/Spring Boot):

- Battle entity classes
- Battle repositories
- Battle service with business logic
- Battle controller with REST endpoints
- DTOs for API communication

### Frontend (React/TypeScript):

- Battle service for API calls
- Battles page (list active/completed battles)
- Create Battle page (select mode, problem, opponent)
- Battle Arena component (online judge with timer)
- Navbar integration

The battle flow will be:

1. User clicks "Battles" in navbar
2. Chooses "Self Battle" or "Battle with Friend"
3. Selects a problem and time limit
4. For friend battles, selects opponent
5. Battle starts, redirects to problem page with timer
6. Timer counts down, XP awarded based on completion time
7. "End Battle" button to submit and finish early

Let me create all the files now...
