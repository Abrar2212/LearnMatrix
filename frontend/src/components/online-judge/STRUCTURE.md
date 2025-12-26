# Online Judge Code Structure

## Overview

The online judge code has been split into modular, reusable components. The main page orchestrates these components for a clean and maintainable architecture.

## Component Structure

### Page Component

- **`src/pages/online-judge/ProblemDetailPage.tsx`** - Main orchestrator page
  - Manages all state (problem, code, submissions, theme, etc.)
  - Handles API calls (fetch problem, languages, submissions)
  - Manages resize logic and event handling
  - Composes all sub-components

### Components (`src/components/online-judge/`)

#### 1. **ProblemDescription.tsx**

- **Purpose**: Displays problem details
- **Features**:
  - Problem title and difficulty
  - Tags
  - Description, input/output format, constraints
  - Examples, explanation, and hints
- **Props**: `problem` (ProblemDetail object)

#### 2. **CodeEditorPanel.tsx**

- **Purpose**: Code editing and submission interface
- **Features**:
  - Language selector dropdown
  - Monaco Editor for code input
  - Run and Submit buttons
  - Displays code templates based on selected language
- **Props**:
  - `code`, `selectedLanguage`, `languages`, `isRunning`, `theme`
  - `onCodeChange`, `onLanguageChange`, `onRunCode`, `onSubmitCode`

#### 3. **OutputPanel.tsx**

- **Purpose**: Displays execution output and test results
- **Features**:
  - Text output display
  - Test case tabs with detailed results
  - Input/expected output/actual output comparison
  - Resizable container with drag handle
  - Pass/fail status indicators
- **Props**:
  - `output`, `outputHeight`, `submissionResult`, `selectedTestCase`
  - `onResizeHandleMouseDown`, `onTestCaseSelect`

#### 4. **SubmissionsTab.tsx**

- **Purpose**: Displays user submissions for the problem
- **Features**:
  - Submissions table with filtering by problem
  - Status badges (AC, WA, RE, CE, TLE)
  - Click to view code (opens CodeModal)
  - Refresh functionality
  - Loading and empty states
- **Props**:
  - `submissions`, `loadingSubmissions`
  - `onStatusClick`, `onTaskClick`, `onRefresh`

#### 5. **CodeModal.tsx**

- **Purpose**: Modal overlay for viewing submission code
- **Features**:
  - Read-only Monaco Editor
  - Displays submission metadata (status, language, score)
  - Close button and overlay dismiss
- **Props**:
  - `submission`, `isOpen`, `theme`, `onClose`

## Data Flow

```
ProblemDetailPage (State Management)
├── Fetch: problem, languages, submissions
├── Handlers: run code, submit code, handle clicks, resize
│
└── Components:
    ├── ProblemDescription ← problem state
    ├── CodeEditorPanel
    │   ↓ (onCodeChange, onRunCode, onSubmitCode)
    │   → updates code, submissionResult, output
    │
    ├── OutputPanel ← output, submissionResult states
    │   ↓ (onResizeHandleMouseDown, onTestCaseSelect)
    │
    ├── SubmissionsTab ← submissions state
    │   ↓ (onStatusClick)
    │   → setShowCodeModal, setSelectedSubmission
    │
    └── CodeModal ← showCodeModal, selectedSubmission states
```

## Key Benefits

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Components can be used in other pages if needed
3. **Testability**: Smaller components are easier to unit test
4. **Maintainability**: Cleaner main page, easier to understand logic flow
5. **Scalability**: Easy to add new features or modify existing ones

## State Management

All state is managed in `ProblemDetailPage.tsx`:

- Problem data (title, description, examples, etc.)
- Code editor state (code, language, templates)
- Submission state (output, results, test cases)
- UI state (active tab, theme, modal visibility)
- Modal state (selected submission for code view)

Components are **presentation-only** and receive state + callbacks as props.

## Future Improvements

1. Move state to Context API for deeper component trees
2. Extract custom hooks (useCodeEditor, useSubmissions, etc.)
3. Add unit tests for each component
4. Consider state management library (Redux/Zustand) if complexity grows
