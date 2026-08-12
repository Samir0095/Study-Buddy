# Study Buddy 🚀

Study Buddy is a comprehensive study-management web application designed for university students to plan their tasks, manage focused study sessions, and review productivity analytics.

This project is built from scratch as a university **Software Engineering Course Project** by a team of 3 students.

---

## 📖 Table of Contents
1. [Project Overview](#-project-overview)
2. [Team Responsibilities](#-team-responsibilities)
3. [Technology Stack](#-technology-stack)
4. [System Architecture](#-system-architecture)
5. [Database Architecture](#-database-architecture)
6. [Installation & Local Setup](#-installation--local-setup)
7. [Running the Application](#-running-the-application)
8. [Git & Collaboration Workflow](#-git--collaboration-workflow)
9. [Testing Strategy](#-testing-strategy)

---

## 🎯 Project Overview
Study Buddy addresses three main questions for a student:
1. **"What do I need to study?"** -> **Study Planner** (Task planning, deadlines, priorities)
2. **"How do I focus while studying?"** -> **Focus / Pomodoro** (Timer, custom intervals, session logging)
3. **"How well am I studying?"** -> **Progress & Statistics** (Focus trends, streak counters, badges)

---

## 👥 Team Responsibilities

### Member 1 (Lead Developer - My Module) — STUDY PLANNER
- Task CRUD operations (Title, Description, Subject, Deadline, Priority, Estimated Time).
- Task sorting (by deadline, priority, estimated hours) & filtering (by subject, priority).
- Daily/weekly dashboard scheduler previews.
- Core monorepo setup, client-server architecture design, and database schema bootstrap.

### Member 2 — FOCUS / POMODORO (Integration Contract Complete)
- Pomodoro timer routines (25m Focus, 5m Break, 15m Break).
- Custom focus durations.
- Binding study timers to specific Planner Tasks.
- Session completion recording.

### Member 3 — PROGRESS & STATISTICS (Integration Contract Complete)
- Dashboard metrics (Total focus minutes, tasks completed vs. remaining ratios).
- Streaks tracking (consecutive study days).
- Subject-wise study breakdowns.
- Visual daily/weekly focus charts (CSS/SVG bars).
- Gamified user achievements & badges.

---

## 💻 Technology Stack
- **Frontend**: React.js SPA (Vite)
- **Styling**: Vanilla CSS (CSS custom variables, modern dark theme, responsive glassmorphism layout)
- **Backend**: Node.js + Express (REST API)
- **Database**: SQLite + Prisma ORM (serverless, file-based relational DB, zero local setup required)
- **Testing**: Jest + Supertest (Backend), Vitest (Frontend)

---

## 🏗️ System Architecture
The application splits concerns using a clean REST API:
- `frontend/` runs on Vite development server on `http://localhost:5173`.
- `backend/` runs Express on `http://localhost:5000`.
- Shared application states are exposed via React Contexts (`AuthContext`, `PlannerContext`).

*For more details, see the complete [System Architecture document](file:///e:/3.2/My/Software%20Engineering/Sessional%201/SW%20Project%20(Study%20Buddy)/docs/architecture.md).*

---

## 🗄️ Database Architecture
We use a normalized relational schema with constraints to manage cascading deletions and linked entries.
- Primary Tables: `User`, `Task`, `StudySession`, `Achievement`.
- SQLite database is saved locally at `backend/prisma/dev.db`.

*For entity fields and relationships, see the [Database Design document](file:///e:/3.2/My/Software%20Engineering/Sessional%201/SW%20Project%20(Study%20Buddy)/docs/database.md).*

---

## 🔧 Installation & Local Setup

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)

### Setup Steps
1. Clone the repository and navigate to the project directory.
2. Install all dependencies across the monorepo:
   ```bash
   npm run install:all
   ```
3. Initialize the SQLite database and run Prisma schema migrations:
   ```bash
   cd backend
   npm run prisma:migrate
   ```
4. Copy the environment variables:
   A base configuration is automatically set up in `/backend/.env`.

---

## 🚀 Running the Application
From the root folder of the project, start both client and server development servers concurrently:
```bash
npm run dev
```
- Frontend client: [http://localhost:5173](http://localhost:5173)
- Backend server: [http://localhost:5000](http://localhost:5000)

---

## 🌿 Git & Collaboration Workflow
To simulate a professional environment, this repository adheres to a strict Git workflow:
- **`main`**: Production-ready, stable code. Direct commits are restricted.
- **`feature/study-planner`**: Active branch for Study Planner tasks.
- **`feature/pomodoro`**: Teammate 1 branch.
- **`feature/progress-statistics`**: Teammate 2 branch.

All features must integrate via **Pull Requests (PRs)** containing descriptive commit summaries (following the imperative present-tense convention).

---

## 🧪 Testing Strategy
Tests are written for both backend API routers and frontend helper algorithms.

### Run Backend API tests
```bash
npm run test:backend
```

### Run Frontend Unit tests
```bash
npm run test:frontend
```
