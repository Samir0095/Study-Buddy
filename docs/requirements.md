# Software Requirements Specification (SRS) - Study Buddy

## 1. Problem Statement & Target Audience
### 1.1 Problem Statement
University students face challenges in managing their academic workloads efficiently. Traditional task managers lack dedicated focus utilities (such as Pomodoro timers) and statistical feedback regarding study habits. Conversely, general timers do not relate sessions back to academic tasks or syllabi. Students need a unified platform that answers:
1. **"What do I need to study?"** (Study Planner)
2. **"How do I focus during study?"** (Focus/Pomodoro Timer)
3. **"How well did I study?"** (Progress & Statistics Dashboard)

### 1.2 Target Audience
- **Primary**: University students managing multiple courses, assignments, and study sessions.
- **Secondary**: High school students or self-directed learners preparing for exams.

---

## 2. Functional Requirements
The system is divided into three core functional modules and an identity management system.

### 2.1 Identity & Access Management (Auth)
- **FR-AUTH-1**: User Registration (Name, Email, Password).
- **FR-AUTH-2**: Secure login and logout.
- **FR-AUTH-3**: Profile management (viewing profile information, changing study preferences).

### 2.2 Study Planner Module (Member 1 - You)
- **FR-PLAN-1**: **Create Task**: Create study tasks with Title, Description, Subject, Deadline, Priority (Low, Medium, High), and Estimated Study Time.
- **FR-PLAN-2**: **List Tasks**: View tasks grouped by completion status (Active vs. Completed).
- **FR-PLAN-3**: **Edit Task**: Update task fields before completion.
- **FR-PLAN-4**: **Delete Task**: Delete tasks permanently from the system.
- **FR-PLAN-5**: **Mark Task Completed**: Complete a task, which automatically calculates total actual time spent vs. estimated time.
- **FR-PLAN-6**: **Filter & Sort**: Filter by priority or subject. Sort by deadline, priority, or estimated time.
- **FR-PLAN-7**: **Daily/Weekly Planner**: A dashboard calendar component displaying tasks due today and this week.

### 2.3 Focus / Pomodoro Module (Member 2 - Teammate 1 Interface)
- **FR-POMO-1**: **Timer Controls**: Start, Pause, Resume, and Reset timer.
- **FR-POMO-2**: **Standard Sessions**: 25 minutes work, 5 minutes short break, 15 minutes long break.
- **FR-POMO-3**: **Custom Timer**: Allow setting custom work and break durations.
- **FR-POMO-4**: **Task Selection**: Select a task from the Study Planner before starting a focus session.
- **FR-POMO-5**: **Session Recording**: Automatically save completed focus intervals to the database once the work timer expires.

### 2.4 Progress & Statistics Module (Member 3 - Teammate 2 Interface)
- **FR-STAT-1**: **Total Study Time**: Sum of durations of all recorded sessions.
- **FR-STAT-2**: **Completion Statistics**: Ratios of completed vs. remaining tasks.
- **FR-STAT-3**: **Daily & Weekly Trends**: Track focused minutes per day/week.
- **FR-STAT-4**: **Subject Breakdown**: Visual breakdown (e.g., charts) of time spent per subject.
- **FR-STAT-5**: **Streaks**: Number of consecutive days with at least one focus session.
- **FR-STAT-6**: **Achievements**: Unlocked badges (e.g., "Deep Work Novice" - 5 focus sessions, "Subject Master" - 10 hours on one subject).

---

## 3. Non-Functional Requirements
- **NFR-1: Usability**: The application must have an intuitive interface requiring zero user training. Spacing and typography must be optimized for focus.
- **NFR-2: Performance**: Page loading and data retrieval (task updates) must take less than 1.5 seconds under normal networking conditions.
- **NFR-3: Security**: Passwords must be hashed using bcrypt on the server before storage. REST API endpoints must protect user data (only the owner can view/edit their own resources).
- **NFR-4: Device Compatibility**: Fully responsive layout matching standard desktop (1280px+) and mobile (360px - 480px) viewport widths.

---

## 4. User Stories

### Study Planner (Member 1)
- *US-101*: As a student, I want to create a task with a specific subject, deadline, priority, and estimated time, so that I can organize my coursework.
- *US-102*: As a student, I want to edit or delete task details when plan details change.
- *US-103*: As a student, I want to view my tasks sorted by upcoming deadlines, so that I don't miss urgent submissions.
- *US-104*: As a student, I want to filter my task list by subject, so that I can focus on studying one course at a time.

### Focus / Pomodoro (Member 2)
- *US-201*: As a student, I want to select a task from my planner before starting my timer, so that the study session is tracked against that specific subject.
- *US-202*: As a student, I want to start, pause, or reset a Pomodoro timer, so I can manage my study sessions dynamically.
- *US-203*: As a student, I want to customize my break durations to adjust to my learning rhythm.

### Progress & Statistics (Member 3)
- *US-301*: As a student, I want to see a chart showing my daily study hours, so I can analyze my productivity trends.
- *US-302*: As a student, I want to see my current study streak, so I stay motivated to keep studying daily.

---

## 5. Use Case Specifications

### Use Case UC-1: Plan & Track Academic Task
1. **Primary Actor**: Registered User.
2. **Precondition**: User is authenticated.
3. **Flow of Events**:
   - User navigates to Study Planner.
   - User inputs Title, Description, Subject, Deadline, Priority, and Est. Time, and clicks "Create Task".
   - System validates input and persists the task.
   - User views task in the Active List.
   - User selects the task in the Focus module and completes a 25-minute Pomodoro.
   - System registers 25-minute session and links it to the Task.
   - User marks the task as Completed in the Planner.
   - System updates task status, increases "Tasks Completed" count, and logs total time.
4. **Postcondition**: Task is marked complete, and statistics are updated.
