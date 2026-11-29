# Graph Report - LearnMatrix  (2026-11-29)

## Corpus Check
- 223 files · ~70,361 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 56 file(s) not represented in the graph (top: .css 49, (none) 4, .example 2)
- WARNING: 56 of 279 files seen (20%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1525 nodes · 3871 edges · 92 communities (53 shown, 39 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 304 edges (avg confidence: 0.86)
- Token cost: 246,405 input · 0 output

## Community Hubs (Navigation)
- Project Docs & READMEs
- Frontend Chat & Auth Services
- Friend System Backend
- Battle System Backend
- Code Execution & Submissions
- Admin Role Documentation
- Problem Solving UI
- App Routing & Battle Pages
- Contributor Applications
- Problem Catalog API
- Profile & Settings UI
- Profile Posts & Likes API
- ProfileService Operations
- JPA Entity Definitions
- Problem Repository & Search
- Service Layer Wiring
- Original Project Idea (PDF)
- JWT & WebSocket Security
- Chat History
- Profile Page & Posts UI
- Contributor Approval Flow
- Auth Controller
- Spring Data Repositories
- General Notifications
- Contributor Problems
- Realtime Chat Messaging
- Forum & Comments UI
- Admin Controller
- Frontend Runtime Deps
- TypeScript Config
- Password Reset & Email
- Frontend Dev Deps
- Landing Page
- Friends UI
- Request/Response DTOs
- Notification Types
- User Auth Service
- FriendService Operations
- Security Config & CORS
- Notification Repositories
- Problems List Page
- App Config (JWT, CORS, Judge0)
- Friend Notifications
- User Posts
- WebSocket Config
- Post Comments
- OAuth2 Login Handler
- Languages & Submission Entity
- Battle Invitations
- Editor & Lint Packages
- Dashboard Charts
- Comment Likes
- Datasource Config
- Profile DTOs
- Problem Test Cases
- Google OAuth Config
- Server/Tomcat Config
- SMTP Settings
- Node TS Config
- Root package.json
- Battle Types
- File Uploads
- Notification Entity
- JPA/Hibernate Config
- Mail Config
- Hero Illustration
- Post Like Entity
- Role Entity
- Problem Tag Entity
- Submission Entity
- Submission Stats
- Multipart Upload Config
- Vite Build
- NPM Scripts
- Frontend HTML Shell
- Tailwind Config
- Sparkle Button
- Chat Upload: Meme
- Admin Debug Script
- STOMP Client
- TypeScript Package
- Chat Upload: Film Still
- Maven Project

## God Nodes (most connected - your core abstractions)
1. `react` - 67 edges
2. `User` - 53 edges
3. `ProfileService` - 48 edges
4. `UserRepository` - 43 edges
5. `Problem` - 37 edges
6. `ProfileController` - 31 edges
7. `react-router-dom` - 30 edges
8. `ApiResponse` - 29 edges
9. `BattleService` - 27 edges
10. `FriendService` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Profile.tsx Component` --semantically_similar_to--> `ProblemDetailPage (Orchestrator)`  [INFERRED] [semantically similar]
  COMMENT_SYSTEM_README.md → frontend/src/components/online-judge/STRUCTURE.md
- `Google Cloud OAuth Client Credentials` --references--> `application.yml Backend Configuration`  [INFERRED]
  docs/GOOGLE_OAUTH_SETUP.md → README.md
- `Phone Access Setup Guide` --conceptually_related_to--> `Google OAuth2 Login Redirect Flow`  [INFERRED]
  MOBILE_ACCESS_GUIDE.md → docs/GOOGLE_OAUTH_SETUP.md
- `Online Judge Code Structure` --conceptually_related_to--> `LearnMatrix Online Judge README`  [INFERRED]
  frontend/src/components/online-judge/STRUCTURE.md → ONLINE_JUDGE_README.md
- `CodeEditorPanel Component` --references--> `Monaco Code Editor`  [INFERRED]
  frontend/src/components/online-judge/STRUCTURE.md → ONLINE_JUDGE_README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Post Like & Comment Feature Stack** — comment_system_readme_postlike, comment_system_readme_postcomment, comment_system_readme_postlikerepository, comment_system_readme_postcommentrepository, comment_system_readme_profilecontroller, frontend_src_services_profileservice, comment_system_readme_profile_component [EXTRACTED 1.00]
- **Password Reset Flow** — forgot_password_setup_reset_password_pages, forgot_password_setup_password_reset_endpoints, forgot_password_setup_passwordresetservice, forgot_password_setup_emailservice, forgot_password_setup_passwordresettokenrepository, forgot_password_setup_passwordresettoken [INFERRED 0.85]
- **Online Judge Presentation-Only Components** — frontend_src_components_online_judge_structure_problemdescription, frontend_src_components_online_judge_structure_codeeditorpanel, frontend_src_components_online_judge_structure_outputpanel, frontend_src_components_online_judge_structure_submissionstab, frontend_src_components_online_judge_structure_codemodal [EXTRACTED 1.00]
- **Gamification Reward Loop (coins, XP, badges, streaks, leaderboard)** — project_idea_reward_progress_system, project_idea_coins_cubes, project_idea_xp_levels, project_idea_badges, project_idea_streaks, project_idea_leaderboard [EXTRACTED 1.00]
- **Elements Borrowed from SoloLearn** — project_idea_sololearn, project_idea_community_forum, project_idea_challenge_mode, project_idea_xp_levels, project_idea_leaderboard [EXTRACTED 1.00]
- **Learning Content Flow (course to lesson to quiz to reward)** — project_idea_courses_lessons, project_idea_quiz_test_engine, project_idea_reward_progress_system, project_idea_content_unlocking [INFERRED 0.85]
- **Admin Role Resolution Flow (user_roles -> ProfileService -> /api/profile/me -> Settings -> Sidebar)** — admin_setup_user_roles_admin_role, admin_setup_profileservice_role_check, contributor_feature_guide_api_profile_me, troubleshooting_admin_settings_isadmin_state, troubleshooting_admin_sidebar_admin_section [EXTRACTED 1.00]
- **Contributor Moderation Workflow (submit -> PENDING -> admin review)** — application_feature_update_application_flow, contributor_feature_guide_problem_status_flow, admin_feature_guide_application_review, admin_feature_guide_problem_review, admin_feature_guide_admin_dashboard [INFERRED 0.85]
- **Navbar Search Request Flow** — search_feature_readme_search_component, frontend_src_services_searchservice, search_feature_readme_searchcontroller, search_feature_readme_searchbyusernameorfullname, search_feature_readme_searchbytitle, search_feature_readme_searchresults_component [INFERRED 0.85]
- **Coding learner scene: developer, language cards and the lightbulb together express learning to program** — frontend_src_assets_images_hero_developer_character, frontend_src_assets_images_hero_programming_language_cards, frontend_src_assets_images_hero_idea_lightbulb, frontend_src_assets_images_hero_learn_to_code_concept [INFERRED 0.85]

## Communities (92 total, 39 thin omitted)

### Community 0 - "Project Docs & READMEs"
Cohesion: 0.05
Nodes (62): Comment System Implementation, post_comments Table, post_likes Table, PostComment Entity, PostCommentRepository, PostLike Entity, PostLikeRepository, Profile.tsx Component (+54 more)

### Community 1 - "Frontend Chat & Auth Services"
Cohesion: 0.05
Nodes (36): axios@^1.6.2, Navbar(), ArrowRightIcon(), Search(), SearchIcon(), SearchProps, SearchResults(), SearchResultsProps (+28 more)

### Community 2 - "Friend System Backend"
Cohesion: 0.07
Nodes (11): FriendController, ApiResponse, FriendDTO, UserFriend, FriendshipStatus, ACCEPTED, BLOCKED, PENDING (+3 more)

### Community 3 - "Battle System Backend"
Cohesion: 0.07
Nodes (13): BattleController, BattleDTO, BattleSubmissionDTO, Battle, BattleStatus, ACTIVE, CANCELLED, COMPLETED (+5 more)

### Community 4 - "Code Execution & Submissions"
Cohesion: 0.05
Nodes (6): LearnMatrixApplication, SubmissionController, TestCase, CodeExecutionService, Run, CodeExecutionServiceTest

### Community 5 - "Admin Role Documentation"
Cohesion: 0.08
Nodes (51): Admin Feature Setup Guide, Admin REST API (/api/admin/applications, /api/admin/problems), Admin Dashboard (/admin, Applications & Problems tabs), Contributor Application Approval/Rejection, users.is_admin Boolean Flag, Navbar Admin Link (orange), Problem Submission Approval/Rejection, isAdmin Field (User entity, ProfileDTO, ProfileService) (+43 more)

### Community 6 - "Problem Solving UI"
Cohesion: 0.10
Nodes (32): ActionButton(), ActionButtonProps, CodeEditorPanel(), CodeEditorPanelProps, CodeModal(), CodeModalProps, Submission, OutputPanel() (+24 more)

### Community 7 - "App Routing & Battle Pages"
Cohesion: 0.11
Nodes (27): react-dom@^18.2.0, App(), AppLayout(), BattleResultsModal(), BattleResultsModalProps, Modal(), ModalProps, ChartData (+19 more)

### Community 8 - "Contributor Applications"
Cohesion: 0.10
Nodes (8): ContributorApplicationDTO, ContributorApplication, ApplicationStatus, APPROVED, PENDING, REJECTED, ContributorApplicationRepository, ContributorApplicationService

### Community 9 - "Problem Catalog API"
Cohesion: 0.11
Nodes (8): ProblemController, ProblemDto, ProblemListDto, ProblemStatus, APPROVED, PENDING, REJECTED, ProblemService

### Community 10 - "Profile & Settings UI"
Cohesion: 0.12
Nodes (22): Toast(), ToastProps, ProfileCard(), BattleHistory(), Connections(), ContributorPanel(), ContributorProblem, TestCase (+14 more)

### Community 13 - "JPA Entity Definitions"
Cohesion: 0.16
Nodes (3): SubmitBattleCodeRequest, ForgotPasswordRequest, ResetPasswordRequest

### Community 14 - "Problem Repository & Search"
Cohesion: 0.10
Nodes (3): SearchController, Problem, ProblemRepository

### Community 15 - "Service Layer Wiring"
Cohesion: 0.16
Nodes (5): ContributorController, LanguageController, LanguageService, SubmissionService, ContributorProblemService

### Community 16 - "Original Project Idea (PDF)"
Cohesion: 0.16
Nodes (24): Admin Panel, Analytics & Insights Dashboard, Achievement Badges, Challenge Mode (head-to-head quiz competitions), Coins/Cubes Currency, Community Forum (Q&A, voting, moderation), Courses & Lessons, Gamification (+16 more)

### Community 18 - "Chat History"
Cohesion: 0.13
Nodes (3): ChatHistoryController, ChatMessage, ChatMessageRepository

### Community 19 - "Profile Page & Posts UI"
Cohesion: 0.15
Nodes (17): SuccessButton(), SuccessButtonProps, AddFriendButton(), AddFriendButtonProps, PostComposer(), Props, PostModal(), PostModalProps (+9 more)

### Community 23 - "General Notifications"
Cohesion: 0.18
Nodes (3): NotificationController, NotificationDTO, NotificationService

### Community 24 - "Contributor Problems"
Cohesion: 0.11
Nodes (10): ContributorProblem, Difficulty, EASY, HARD, MEDIUM, ProblemStatus, APPROVED, PENDING (+2 more)

### Community 25 - "Realtime Chat Messaging"
Cohesion: 0.13
Nodes (7): ChatController, ChatMessageDTO, MessageType, CHAT, IMAGE, JOIN, LEAVE

### Community 26 - "Forum & Comments UI"
Cohesion: 0.26
Nodes (14): PostCard(), PostCardProps, CommentInput(), CommentInputProps, CommentItem(), Props, PostsList(), Props (+6 more)

### Community 28 - "Frontend Runtime Deps"
Cohesion: 0.11
Nodes (19): dependencies, emoji-picker-react@^4.16.1, flowbite@^4.0.1, flowbite-react@^0.12.16, gsap@^3.14.2, react@^18.2.0, react-icons@^5.5.0, react-router-dom@^6.21.0 (+11 more)

### Community 29 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+10 more)

### Community 30 - "Password Reset & Email"
Cohesion: 0.17
Nodes (4): PasswordResetToken, PasswordResetTokenRepository, EmailService, PasswordResetService

### Community 31 - "Frontend Dev Deps"
Cohesion: 0.12
Nodes (17): devDependencies, autoprefixer@^10.4.23, eslint-plugin-react-refresh@^0.4.5, postcss@^8.5.6, @tailwindcss/postcss@^4.1.18, @types/react@^18.2.43, @types/react-dom@^18.2.17, @typescript-eslint/eslint-plugin@^6.14.0 (+9 more)

### Community 32 - "Landing Page"
Cohesion: 0.24
Nodes (9): NavbarBeforeLogin(), About(), Contact(), Features(), featuresData, Hero(), Home(), scrollToSection() (+1 more)

### Community 33 - "Friends UI"
Cohesion: 0.20
Nodes (11): FriendList(), FriendsSection(), FriendsSectionProps, ProfileSidebar, Props, UserProfile, FriendsPage(), Friend (+3 more)

### Community 35 - "Request/Response DTOs"
Cohesion: 0.28
Nodes (6): AuthResponse, ContributorProblemDTO, TestCaseDTO, FriendRequestDTO, LoginRequest, SignupRequest

### Community 36 - "Notification Types"
Cohesion: 0.12
Nodes (16): NotificationType, APP_APPROVED, APP_REJECTED, BATTLE_ACCEPTED, BATTLE_INVITE, COMMENT_LIKE, COMMENT_REPLY, CONTRIB_APP (+8 more)

### Community 37 - "User Auth Service"
Cohesion: 0.23
Nodes (3): User, UserRepository, AuthService

### Community 41 - "Problems List Page"
Cohesion: 0.21
Nodes (11): DifficultyFilter, DifficultyFilterProps, filters, ProblemsHeader(), ProblemsHeaderProps, getDifficultyColor(), ProblemsTable(), ProblemsTableProps (+3 more)

### Community 42 - "App Config (JWT, CORS, Judge0)"
Cohesion: 0.14
Nodes (14): app, cors, frontend-url, judge, judge0, jwt, oauth2, allowed-origins (+6 more)

### Community 43 - "Friend Notifications"
Cohesion: 0.18
Nodes (6): FriendNotificationDTO, FriendNotification, NotificationType, FRIEND_ACCEPTED, FRIEND_REJECTED, FRIEND_REQUEST

### Community 49 - "Battle Invitations"
Cohesion: 0.27
Nodes (6): BattleInvitation, InvitationStatus, ACCEPTED, PENDING, REJECTED, BattleInvitationRepository

### Community 50 - "Editor & Lint Packages"
Cohesion: 0.18
Nodes (10): @monaco-editor/react@^4.7.0, eslint@^8.55.0, eslint-plugin-react-hooks@^4.6.0, @monaco-editor/react, name, private, type, version (+2 more)

### Community 51 - "Dashboard Charts"
Cohesion: 0.31
Nodes (10): ActivityChart(), BarList(), ChartSubmission, countBy(), DashboardCharts(), dayKey(), lastDays(), niceMax() (+2 more)

### Community 53 - "Datasource Config"
Cohesion: 0.20
Nodes (10): name, import, driver-class-name, password, url, username, spring, application (+2 more)

### Community 54 - "Profile DTOs"
Cohesion: 0.39
Nodes (3): ProfileDTO, ProfileStats, ProfileUpdateRequest

### Community 56 - "Google OAuth Config"
Cohesion: 0.22
Nodes (9): registration, client-id, client-secret, redirect-uri, scope, client, google, oauth2 (+1 more)

### Community 57 - "Server/Tomcat Config"
Cohesion: 0.25
Nodes (7): server, forward-headers-strategy, max-http-request-header-size, port, tomcat, max-http-form-post-size, max-http-header-size

### Community 58 - "SMTP Settings"
Cohesion: 0.25
Nodes (8): smtp, auth, connectiontimeout, starttls, timeout, writetimeout, enable, required

### Community 59 - "Node TS Config"
Cohesion: 0.25
Nodes (7): compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, skipLibCheck, include

### Community 60 - "Root package.json"
Cohesion: 0.36
Nodes (7): dependencies, @heroui/react@^2.8.7, @material-tailwind/react@^2.1.10, @monaco-editor/react@^4.7.0, @monaco-editor/react, @heroui/react, @material-tailwind/react

### Community 61 - "Battle Types"
Cohesion: 0.33
Nodes (5): CreateBattleRequest, BattleType, FRIEND, RANDOM, SELF

### Community 64 - "JPA/Hibernate Config"
Cohesion: 0.29
Nodes (7): ddl-auto, dialect, hibernate, properties, show-sql, hibernate, jpa

### Community 65 - "Mail Config"
Cohesion: 0.29
Nodes (7): host, password, port, properties, username, mail, mail

### Community 66 - "Hero Illustration"
Cohesion: 0.53
Nodes (6): Developer Character, Hero Illustration (developer coding at desk), Idea Lightbulb, Learning to Code / Programming Practice, Floating Programming Language Cards (CSS, C+), Crossed-out Monitor Speech Bubble

### Community 72 - "Multipart Upload Config"
Cohesion: 0.40
Nodes (5): enabled, max-file-size, max-request-size, multipart, servlet

### Community 73 - "Vite Build"
Cohesion: 0.40
Nodes (4): vite@^5.0.8, @vitejs/plugin-react@^4.2.1, vite, @vitejs/plugin-react

### Community 74 - "NPM Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 75 - "Frontend HTML Shell"
Cohesion: 0.50
Nodes (4): LearnMatrix Frontend Entry HTML, Font Awesome 6.4.0 CDN, Lato & JetBrains Mono Google Fonts, React Root Mount (#root, /src/main.tsx)

### Community 76 - "Tailwind Config"
Cohesion: 0.50
Nodes (3): tailwindcss@^4.1.18, config, tailwindcss

### Community 77 - "Sparkle Button"
Cohesion: 0.67
Nodes (3): Button(), Props, SparkleIcon()

## Ambiguous Edges - Review These
- `database/schema.sql` → `Hibernate ddl-auto Schema Management`  [AMBIGUOUS]
  ONLINE_JUDGE_README.md · relation: conceptually_related_to
- `Spring Boot 3.4.0 Backend (Java 21)` → `Backend Setup Guide`  [AMBIGUOUS]
  SETUP_GUIDE.md · relation: conceptually_related_to
- `Developer Character` → `Crossed-out Monitor Speech Bubble`  [AMBIGUOUS]
  frontend/src/assets/images/hero.png · relation: conceptually_related_to

## Knowledge Gaps
- **63 isolated node(s):** `com.learnmatrix:learnmatrix-backend`, `SELF`, `FRIEND`, `RANDOM`, `PENDING` (+58 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 428 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Friends UI` to `Landing Page`, `Frontend Chat & Auth Services`, `Problem Solving UI`, `App Routing & Battle Pages`, `Problems List Page`, `Profile & Settings UI`, `Sparkle Button`, `Editor & Lint Packages`, `Profile Page & Posts UI`, `Dashboard Charts`, `Forum & Comments UI`, `Frontend Runtime Deps`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **What connects `com.learnmatrix:learnmatrix-backend`, `SELF`, `FRIEND` to the rest of the system?**
  _63 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Project Docs & READMEs` be split into smaller, more focused modules?**
  _Cohesion score 0.0505175983436853 - nodes in this community are weakly interconnected._
- **Why does `problems Table (author_id, source SYSTEM/CONTRIBUTOR)` connect `Admin Role Documentation` to `Frontend Chat & Auth Services`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Frontend Chat & Auth Services` be split into smaller, more focused modules?**
  _Cohesion score 0.054987212276214836 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `database/schema.sql` and `Hibernate ddl-auto Schema Management`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Spring Boot 3.4.0 Backend (Java 21)` and `Backend Setup Guide`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._