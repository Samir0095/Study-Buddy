# Software Engineering Project Report: Study Buddy

**Course**: Software Engineering Sessional  
**Project Title**: Study Buddy — Academic Study-Management Web Application  
**Development Team**:
*   **Samir Yeasir Ali** (ID: 2203095) — *Study Planner Module*
*   **Omi Chowdhury** (ID: 2203094) — *Focus / Pomodoro Module*
*   **Rubayat Ahsan Fardin** (ID: 2203096) — *Progress & Statistics Module*

---

## 1. Executive Summary
University students face a demanding academic environment, requiring them to juggle multiple courses, assignments, and exam schedules. Traditionally, managing this workload is fragmented: students plan their assignments in one application, use a separate physical or digital timer to maintain focus, and manually reflect on their study habits, if at all. This lack of integration leads to friction, drop-offs, and a failure to maintain long-term focus. Study Buddy is a study-management web application engineered specifically for university students to solve this problem by uniting task planning, cognitive focus, and progress analytics under a single, cohesive client-server platform.

The core value proposition of Study Buddy lies in the synergy of its three primary modules. When a student creates an academic task in the **Study Planner** (specifying estimated study time, priority, and subject), they can instantly import it into the **Focus / Pomodoro** module. As they complete focus intervals, the system automatically logs their actual study durations. Finally, the **Progress & Statistics** module aggregates these logs to update study streaks, calculate subject-wise study distributions, and unlock achievements. This closed-loop system replaces generic productivity utilities with a seamless pipeline: Task ➔ Study Session ➔ Analytics ➔ Dashboard.

Architecturally, the application utilizes a Node.js/Express REST API backend, a React.js single-page frontend, a serverless SQLite database, and Prisma ORM. By employing a monorepo setup, the development team divided responsibilities into clear module boundaries, enabling independent features to merge without conflicts. This system was designed, documented, and thoroughly tested using Jest (backend integration testing) and Vitest (frontend unit testing) to guarantee a production-grade codebase compliant with professional software engineering methodologies.

---

## 2. Team Responsibility Matrix
To simulate a professional software development lifecycle, responsibilities were partitioned into isolated module boundaries:

| Member Name | Student ID | Assigned Module | Key Deliverables |
| :--- | :--- | :--- | :--- |
| **Samir Yeasir Ali** | **2203095** | **Study Planner** | Monorepo root config, database setup, user authentication context, task adding (creation), editing, deleting, and completion (status toggles) frontend and backend APIs, filtering/sorting queries, planner page layouts, calendar views, CSS design system variables. |
| **Omi Chowdhury** | **2203094** | **Focus / Pomodoro** | Pomodoro timer routines, audio buzzer alerts, custom focus durations, task dropdown linkage frontend interface, session completion tracking database API. |
| **Rubayat Ahsan Fardin** | **2203096** | **Progress & Statistics** | Dashboard status cards calculations (streaks, study times), daily trend bar charts (SVG), subject breakdown progress maps, gamified achievements & badges. |

---

## 3. Requirements Specification

### 3.1 Functional Requirements
- **FR-AUTH (Shared)**: User registration with email/password validation, secure login with JWT token issuance, and logout session clearance.
- **FR-PLAN (Samir Yeasir Ali)**: Full study task CRUD operations (task creation/adding, editing fields, deleting, and status checkbox completion toggles) with attributes (Title, Description, Subject, Deadline, Priority, Estimated Study Hours). Includes course-wise task filtering, searching, and sorting dynamically by deadline, priority, or estimated time.
- **FR-POMO (Omi Chowdhury)**: Focus timer interface supporting standard Pomodoro blocks (25m work, 5m short break, 15m long break) and custom intervals. Includes selecting an active task to link session history, and auto-saving sessions to the database on countdown completion.
- **FR-STAT (Rubayat Ahsan Fardin)**: Aggregated dashboard statistics (consecutive daily streaks, total study hours, tasks completed ratios), subject study breakdowns, daily SVG trend charts, and unlocked achievements.

### 3.2 Non-Functional Requirements
- **NFR-Usability (Shared)**: Focused dark mode glassmorphism interface design optimized to minimize cognitive overload and eye strain during extended work periods.
- **NFR-Performance (Shared)**: Database query and application loading response time restricted to under 1.5 seconds under standard network latency.
- **NFR-Security (Shared)**: Salted bcrypt password hashing and secure token validation on REST API request headers to prevent unauthorized access.
- **NFR-Responsiveness (Shared)**: Fluid layouts scaling from mobile viewports (360px wide) to desktop monitors (1920px wide) utilizing CSS Flexbox and media queries.

---

## 4. System Architecture & Design
The system implements a **Client-Server Architecture** separating the layout presentation from resource management and database operations.

```
       +---------------------------------------------+
       |             Browser client (React)          |
       |  +---------------------------------------+  |
       |  |          State Context Layers         |  |
       |  |  [AuthContext]   [PlannerContext]     |  |
       |  +-------------------+-------------------+  |
       +----------------------|----------------------+
                              | JSON payloads (REST)
                              v
       +---------------------------------------------+
       |             Express.js Web Server           |
       |  +---------------------------------------+  |
       |  |           Route Controller APIs       |  |
       |  |  /api/auth   /api/tasks   /api/stats  |  |
       |  +-------------------+-------------------+  |
       +----------------------|----------------------+
                              | Prisma ORM queries
                              v
       +---------------------------------------------+
       |               SQLite Database               |
       |  [User]    [Task]    [Session]    [Badge]   |
       +---------------------------------------------+
```

### Purpose of Selection
The Client-Server architecture was selected to achieve a clean **Separation of Concerns**. By decoupling the user interface (React frontend) from the business logic and database queries (Express backend), the application ensures high scalability, easier maintenance, and independent development. This decoupling is further reinforced by a **monorepo structure**, which simplifies configuration and local setup while allowing multiple developers to work concurrently on separate modules without code collisions.

### Monorepo Structure
- `/backend`: Server startup, REST controllers, Express routes, auth middlewares, Jest tests, and Prisma schema definitions.
- `/frontend`: React SPA components, Context providers, styling assets, and Vitest test suite.
- `/docs`: Requirements, architecture diagrams, database schemas, and design guidelines.

---

## 5. Database Design
We engineered a normalized relational structure using **SQLite** for zero-configuration setup for our developers.

```
+--------------------+        1 : N        +--------------------+
|        User        |-------------------->|        Task        |
|  - id (PK)         |                     |  - id (PK)         |
|  - email (Unique)  |                     |  - userId (FK)     |
|  - password        |                     |  - title           |
|  - name            |                     |  - subject         |
|  - createdAt       |                     |  - deadline        |
+--------------------+                     |  - priority        |
    |          |                           |  - estimatedHours  |
    | 1 : N    | 1 : N                     |  - isCompleted     |
    v          v                           +--------------------+
+-------+  +--------------+                          |
|Badge  |  | StudySession |                          | 1 : N
+-------+  |  - id (PK)   |<-------------------------+ (ON DELETE SET NULL)
           |  - userId(FK)|
           |  - taskId(FK)|
           |  - duration  |
           |  - subject   |
           +--------------+
```

### Purpose of Selection
SQLite was selected as our database engine because it is a **serverless, self-contained, and zero-configuration** file-based database. This choice eliminates the overhead of setting up and running a local database server daemon (like PostgreSQL or MySQL), allowing any team member to run the application immediately after cloning the repository. The schema relations are structured in Third Normal Form (3NF) to enforce data integrity, eliminate data redundancy, and ensure reliable foreign key references mapped via Prisma ORM.

### Normalization Verification
- **1NF**: All columns contain atomic values. No repeating structures.
- **2NF**: All non-key attributes depend fully on the primary key (UUIDs) of their tables.
- **3NF**: No transitive dependencies. E.g., a study session stores its linked task ID but copies the subject name so that if the parent task is deleted, the session logs remain integral for historical analytics.

---

## 6. Detailed Module Implementations

### 6.1 Study Planner Module (Samir Yeasir Ali)
- **Task Controller**: Manages database queries for task adding (creation), editing, deleting, and completing, as well as filtering tasks based on subject search queries, completion statuses, and sorting keys.
- **Planner Context**: Standardized client task adding, editing, deleting, and completion triggers that sync directly to backend REST endpoints.
- **User Interface**: Designed responsive task listing dashboards, forms in modal popups for adding and editing tasks, and checked validation conditions (e.g., preventing negative hours, empty titles, or past deadlines).

### 6.2 Focus / Pomodoro Module (Omi Chowdhury)
- **Focus Timer**: Configured work/break intervals and a custom minute inputs handler.
- **Linked Sessions**: Wired the dropdown listing active planner tasks to bind session records to specific courses on complete.
- **Backend Logging**: Connected countdown triggers to automatically issue `POST /api/sessions` on timer completion.

### 6.3 Progress & Statistics Module (Rubayat Ahsan Fardin)
- **Metrics Aggregation**: Engineered backend grouping methods calculating study minutes sum, completed tasks count, and subject breakdowns.
- **Streak Calculation**: Coded date difference logic evaluating successive study days.
- **Badges Engine**: Built an achievements framework that auto-creates unlocked badges in SQLite when threshold focus targets are met.

---

## 7. Testing & Quality Assurance

### 7.1 Backend API Integration Tests (Jest)
We implemented automated integration test sweeps in [tasks.test.js](file:///e:/3.2/My/Software%20Engineering/Sessional/Lab 1/SW Project (Study Buddy)/backend/tests/tasks.test.js) validating:
1. Creating tasks returns status `201` and stores fields correctly.
2. Input sanitization (catches negative times, empty titles, and incorrect deadlines).
3. Query lists returning only the owner's tasks.
4. Upgrades and task deletions.

*Status: **PASS (100%)***

### 7.2 Frontend Unit Tests (Vitest)
Coded isolated helper unit tests in [plannerHelpers.test.js](file:///e:/3.2/My/Software%20Engineering/Sessional/Lab 1/SW Project (Study Buddy)/frontend/src/tests/plannerHelpers.test.js) validating:
1. Filtering task matrices by subject searches (case-insensitive) and priority flags.
2. Sorting tasks by priority weight, chronological deadline date differences, and estimated hours.

*Status: **PASS (100%)***

---

## 8. Git & Collaboration History
A strict branching strategy was used to manage contributions:
- `main`: Checked production baseline.
- `feature/study-planner`: Branch where baseline configs and Study Planner features were coded.
- `feature/pomodoro`: Branch where teammate 1 coded focus timers.
- `feature/progress-statistics`: Branch where teammate 2 built statistical charts and badge engines.

All features were integrated back into `main` using **GitHub Pull Requests (PRs)** to ensure code review consistency.

---

## 9. Conclusion & Future Enhancements
Study Buddy successfully demonstrates a modular, normalized client-server web application appropriate for a Software Engineering sessional project. 

Future upgrades include:
1. **Google Calendar Sync**: Syncing deadline dates directly into external schedules.
2. **AI Study Assistant**: Generating weekly study timetables based on task priorities and deadlines.
3. **Peer Groups**: Real-time collaborative lobby focus rooms via WebSockets.
