# Search Feature Implementation

## Overview

The search feature allows users to quickly find other users and problems directly from the navbar. Results appear in a dropdown as you type.

## Features

### User Search

- Search by username or full name
- Shows up to 5 matching users
- Displays user avatar, full name, username, and title
- Click on a user result to navigate to their profile

### Problem Search

- Search by problem title
- Shows up to 5 matching problems (active and approved only)
- Displays problem title, difficulty badge, and acceptance rate
- Click on a problem to navigate to its detail page

### Real-time Search

- Auto-search with 300ms debounce (prevents excessive API calls)
- Minimum 2 characters required to trigger search
- Loading indicator while searching
- Empty state when no results found

## Technical Implementation

### Backend (Java Spring Boot)

#### SearchController

- **Endpoint**: `GET /api/search?q={query}`
- **Location**: `backend/src/main/java/com/learnmatrix/controller/SearchController.java`
- Returns both users and problems in a single response
- Limits results to 5 per category for performance

#### Updated Repositories

- **UserRepository**: Added `searchByUsernameOrFullName()` method with case-insensitive LIKE query
- **ProblemRepository**: Added `searchByTitle()` method for active, approved problems only

### Frontend (React + TypeScript)

#### Components

- **SearchResults**: Dropdown component displaying search results

  - Location: `frontend/src/components/navbar/SearchResults.tsx`
  - Handles user and problem result rendering
  - Click handlers navigate to appropriate pages

- **Search**: Updated navbar search component
  - Location: `frontend/src/components/navbar/Search.tsx`
  - Debounced search with useEffect
  - Click-outside detection to close dropdown
  - Shows results as user types

#### Services

- **searchService**: API client for search endpoint
  - Location: `frontend/src/services/searchService.ts`
  - TypeScript interfaces for type safety

#### Styling

- **SearchResults.css**: Dropdown styling with hover states, badges, and scrollbar
- Responsive design (320px width on mobile, 400px on desktop)
- Difficulty badges color-coded (Easy: green, Medium: yellow, Hard: red)

## Usage

### For Users

1. Click or hover over the search icon in the navbar
2. Type at least 2 characters
3. View results in the dropdown (users and problems sections)
4. Click any result to navigate to that page
5. Click outside or close the search to dismiss results

### For Developers

#### Testing Search

```bash
# Start backend
cd backend
mvn spring-boot:run

# Start frontend (separate terminal)
cd frontend
npm run dev
```

#### API Testing (curl)

```bash
# Search for users and problems
curl "http://localhost:8080/api/search?q=array"
```

#### Expected Response

```json
{
  "users": [
    {
      "userId": 1,
      "username": "john_doe",
      "fullName": "John Doe",
      "profilePictureUrl": "...",
      "title": "Software Engineer",
      "bio": "..."
    }
  ],
  "problems": [
    {
      "problemId": 5,
      "title": "Two Sum Array",
      "slug": "two-sum-array",
      "difficulty": "Easy",
      "acceptanceRate": 45.2
    }
  ]
}
```

## Performance Considerations

- **Debouncing**: 300ms delay prevents excessive API calls
- **Result Limits**: Maximum 5 results per category
- **Indexed Queries**: Database queries use LIKE with indexes on username/fullName/title columns
- **Lazy Rendering**: Results only rendered when dropdown is visible

## Future Enhancements

- Add search filters (difficulty for problems, role for users)
- Implement search history
- Add keyboard navigation (arrow keys, Enter)
- Highlight matched text in results
- Add pagination for more results
- Include forum posts in search results
- Add recent searches feature
- Implement search analytics

## Security

- Query parameter sanitization handled by Spring Data JPA
- SQL injection prevention via parameterized queries
- No sensitive user data exposed in search results
- Rate limiting can be added if needed

## Accessibility

- Keyboard navigation support (Tab, Enter)
- ARIA labels for screen readers
- Focus management for search input
- High contrast difficulty badges

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive design
- Touch-friendly interaction on mobile devices
