# Database Design Document - Study Buddy

## 1. Database Technology Selection
We use **SQLite** as the database engine paired with **Prisma ORM**.
- **SQLite** is a file-based, serverless SQL database. It eliminates the need for team members to run separate database servers (like PostgreSQL or MySQL) locally, reducing configuration issues to zero.
- **Prisma** handles data migrations, triggers validation types, and interfaces naturally with Express controllers.

---

## 2. Entity-Relationship (ER) Schema

### 2.1 User
Represents a student registered on the platform.
- `id` (String, Primary Key): Unique UUID.
- `email` (String, Unique): Normalized lowercase email.
- `password` (String): Hashed password (using bcrypt).
- `name` (String): User's profile name.
- `createdAt` (DateTime): Timestamp of account creation.

### 2.2 Task
Represents an academic study chore created by the user.
- `id` (String, Primary Key): Unique UUID.
- `userId` (String, Foreign Key): Reference to `User.id` (ON DELETE CASCADE).
- `title` (String): Title of the task.
- `description` (String, Optional): Detail description.
- `subject` (String): Subject category (e.g., "Maths", "Database").
- `deadline` (DateTime): Expiry date/time.
- `priority` (Enum: `LOW`, `MEDIUM`, `HIGH`).
- `estimatedHours` (Float): Projected study time.
- `isCompleted` (Boolean): Default `false`.
- `createdAt` (DateTime).

### 2.3 StudySession
Represents an actual interval of focused studying tracked by the Pomodoro timer.
- `id` (String, Primary Key): Unique UUID.
- `userId` (String, Foreign Key): Reference to `User.id` (ON DELETE CASCADE).
- `taskId` (String, Foreign Key, Optional): Reference to `Task.id` (ON DELETE SET NULL).
- `durationSec` (Integer): Total focus time in seconds.
- `subject` (String): Course category (copied from Task or custom-named if task is null).
- `createdAt` (DateTime): Timestamp of when the session concluded.

### 2.4 Achievement
Represents gamified badges unlocked by user study behavior (e.g. streaks, focus duration, completed tasks).
- `id` (String, Primary Key): Unique UUID.
- `userId` (String, Foreign Key): Reference to `User.id` (ON DELETE CASCADE).
- `title` (String): Name of the badge (e.g. "Focus Initiate").
- `description` (String): Description of achievement requirements.
- `unlockedAt` (DateTime): Timestamp of unlock.

---

## 3. Relationships & Cardinality

1. **User (1) to Task (N)**: One user can create multiple study tasks. Each task belongs to exactly one user.
2. **User (1) to StudySession (N)**: One user can log multiple study sessions.
3. **Task (1) to StudySession (N)**: A study task can have multiple study sessions. A session is optional to a task (the user might study custom subjects not linked to a task), and if the task is deleted, the session remains in database for historical statistics but its `taskId` is set to null (Set Null constraint).
4. **User (1) to Achievement (N)**: One user can unlock multiple badges.

```
+------------+        1 : N        +------------+
|    User    |-------------------->|    Task    |
+------------+                     +------------+
      |                                  |
      | 1 : N                            | 1 : N (Optional, Set Null)
      v                                  v
+------------+                     +--------------+
|Achievement |                     | StudySession |
+------------+                     +--------------+
```

---

## 4. Normalization Verification
- **First Normal Form (1NF)**: All column values are atomic (e.g. email, password, priority are simple strings/enums). There are no repeating groups.
- **Second Normal Form (2NF)**: All non-prime attributes are fully functionally dependent on the Primary Keys of their respective tables.
- **Third Normal Form (3NF)**: No transitive dependencies exist. For example, in the `StudySession` table, fields like `durationSec` and `subject` depend solely on the `id` of the session, not on each other or on other foreign entities.

---

## 5. Indexes
For optimal database query performance, indexes will be created on:
- `User.email` (Unique index)
- `Task.userId` (Filter queries by user)
- `StudySession.userId` (Aggregate sessions for stats)
- `StudySession.taskId` (Track session history for a single task)
