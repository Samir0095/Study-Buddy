# System Architecture Document - Study Buddy

## 1. System Overview
Study Buddy is built using a **Client-Server (REST API)** architecture. The system is managed as a monorepo containing a frontend client (React SPA) and a backend server (Node/Express).

```
+--------------------------------------------------------------+
|                         User Browser                         |
|  +--------------------------------------------------------+  |
|  |                   React SPA Client                     |  |
|  |  +------------------+ +----------------+ +-----------+  |  |
|  |  |  Study Planner   | | Pomodoro Timer | | Statistics|  |  |
|  |  +------------------+ +----------------+ +-----------+  |  |
|  |  +--------------------------------------------------+  |  |
|  |  |                 Common Theme/CSS                 |  |  |
|  |  +--------------------------------------------------+  |  |
|  +---------------------------+----------------------------+  |
+------------------------------|-------------------------------+
                               | REST APIs / JSON
                               v
+--------------------------------------------------------------+
|                      Node.js Express Server                  |
|  +--------------------------------------------------------+  |
|  |                      REST Controllers                  |  |
|  +---------------------------+----------------------------+  |
|                              | Database Actions (ORM)        |
|                              v                              |
|  +--------------------------------------------------------+  |
|  |                      Prisma Engine                     |  |
|  +---------------------------+----------------------------+  |
+------------------------------|-------------------------------+
                               v
+--------------------------------------------------------------+
|                        SQLite Database                       |
+--------------------------------------------------------------+
```

---

## 2. Directory Structure
```
/
├── package.json               # Monorepo command runner
├── docs/                      # Software Engineering Design Documentation
│   ├── requirements.md
│   ├── architecture.md
│   ├── database.md
│   └── design_system.md
├── backend/                   # Backend API Server
│   ├── package.json
│   ├── prisma/                # Schema and SQLite migrations
│   │   └── schema.prisma
│   ├── src/
│   │   ├── index.js           # Server startup & middleware configuration
│   │   ├── controllers/       # Route request-response controllers
│   │   │   ├── authController.js
│   │   │   ├── taskController.js
│   │   │   ├── sessionController.js
│   │   │   └── statsController.js
│   │   ├── routes/            # Express route bindings
│   │   ├── middleware/        # Authentication & validation middleware
│   │   └── utils/             # Helpers (bcrypt, jwt helper)
│   └── tests/                 # Backend API test suite
└── frontend/                  # Frontend Client (React)
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── index.css          # Design system CSS Variables and baseline rules
    │   ├── components/        # Reusable UI elements (Buttons, Input, Card, Modal)
    │   ├── context/           # React state contexts (AuthContext, StudyPlannerContext)
    │   ├── pages/             # Layout pages (Login, Dashboard, Planner, Focus, Stats)
    │   └── utils/             # API request wrappers and date formatters
```

---

## 3. Module Boundaries & Data Flow
To ensure the 3 team members can work concurrently without git conflicts and tight coupling:
- **Planner (Member 1)** controls the `Task` model. It updates `/api/tasks`.
- **Pomodoro (Member 2)** reads tasks from the planner via the frontend Context or an API, and commits to the `StudySession` model by calling POST `/api/sessions`.
- **Progress & Stats (Member 3)** reads both completed tasks and recorded study sessions via GET `/api/stats` to aggregate data and output charts.

### Frontend Integration Strategy
We use React Context to manage shared state at the root level:
- **`AuthContext`**: Manages current user token, profile details, and authentication status.
- **`PlannerContext`**: Exposes lists of tasks, reload triggers, and action handlers (`createTask`, `updateTask`, `deleteTask`).
- **`SessionContext` (Stubbed for Member 2)**: Provides methods to log and read study sessions.

---

## 4. API Specification

### 4.1 Authentication APIs
- `POST /api/auth/register` - Create user. Request payload: `{ name, email, password }`.
- `POST /api/auth/login` - Validate credentials. Returns JWT token and User object.
- `GET /api/auth/me` - Validate active token. Returns User object.

### 4.2 Study Planner APIs (Member 1)
- `GET /api/tasks` - Get list of user's tasks (supports `subject`, `priority` filters, and sorting queries).
- `POST /api/tasks` - Create a new study task.
- `PUT /api/tasks/:id` - Update fields of an existing task (e.g. `isCompleted`, `title`, `priority`).
- `DELETE /api/tasks/:id` - Delete a task.

### 4.3 Pomodoro API (Member 2)
- `POST /api/sessions` - Log a completed study session. Request payload: `{ taskId, durationSec, subject }`.
- `GET /api/sessions` - Get list of study sessions.

### 4.4 Statistics API (Member 3)
- `GET /api/stats/dashboard` - Get aggregated summary of statistics (Total minutes, tasks ratio, streaks, streak list).
- `GET /api/stats/subjects` - Get total hours spent per subject.

---

## 5. Naming & Coding Conventions
- **Variables & Functions**: camelCase (e.g., `createTask`, `studyTimeMinutes`).
- **React Components**: PascalCase (e.g., `TaskCard`, `TimerButton`).
- **Database Tables/Models**: PascalCase Singular (e.g., `User`, `StudySession`).
- **CSS Class Names**: BEM (Block-Element-Modifier) style or simple lowercase separated by dashes (e.g., `btn`, `btn--primary`, `task-card`).
- **REST Endpoints**: Lowercase, plural nouns (e.g., `/api/tasks`).
- **Git Commits**: Imperative present-tense (e.g., "Add task creation modal", "Fix timer reset bug").
