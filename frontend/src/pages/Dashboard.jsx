import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePlanner } from '../context/PlannerContext';
import { api } from '../utils/api';

export const Dashboard = ({ setActivePage }) => {
  const { user } = useAuth();
  const { tasks } = usePlanner();
  const [stats, setStats] = useState({
    tasksCompleted: 0,
    tasksRemaining: 0,
    totalStudyTimeMinutes: 0,
    streak: 0,
    dailyStats: [],
    achievements: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.get('/stats/dashboard');
        setStats(data);
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [tasks]);

  const activeTodayTasks = tasks.filter((t) => {
    if (t.isCompleted) return false;
    const deadline = new Date(t.deadline);
    const today = new Date();
    return (
      deadline.getDate() === today.getDate() &&
      deadline.getMonth() === today.getMonth() &&
      deadline.getFullYear() === today.getFullYear()
    );
  });

  const activeWeekTasks = tasks.filter((t) => {
    if (t.isCompleted) return false;
    const deadline = new Date(t.deadline);
    const today = new Date();
    const oneWeekFromNow = new Date();
    oneWeekFromNow.setDate(today.getDate() + 7);
    return deadline >= today && deadline <= oneWeekFromNow;
  });

  // Calculate max minutes to scale chart heights
  const maxMins = stats.dailyStats.reduce((max, curr) => (curr.durationMinutes > max ? curr.durationMinutes : max), 10);

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <h1>Welcome, {user.name}! 👋</h1>
        <p className="text-muted" style={{ marginBottom: '1rem' }}>Here is your academic progress overview for today.</p>
      </div>

      {loading ? (
        <div className="dashboard-loading shimmer glass-panel" style={{ height: '400px' }} />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card glass-panel">
              <span className="stat-icon">⏱️</span>
              <div className="stat-info">
                <span className="stat-value">{stats.totalStudyTimeMinutes}m</span>
                <span className="stat-label">Focused Study Time</span>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <span className="stat-icon">✅</span>
              <div className="stat-info">
                <span className="stat-value">{stats.tasksCompleted}</span>
                <span className="stat-label">Tasks Completed</span>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <span className="stat-icon">📋</span>
              <div className="stat-info">
                <span className="stat-value">{stats.tasksRemaining}</span>
                <span className="stat-label">Tasks Remaining</span>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <span className="stat-icon">🔥</span>
              <div className="stat-info">
                <span className="stat-value">{stats.streak} days</span>
                <span className="stat-label">Daily Streak</span>
              </div>
            </div>
          </div>

          <div className="dashboard-content-grid">
            {/* Left section: Charts and Trends */}
            <div className="dashboard-charts glass-panel">
              <h3>Focus Time Trend (Last 7 Days)</h3>
              <div className="bar-chart-container">
                {stats.dailyStats.map((day) => {
                  const pct = Math.min((day.durationMinutes / maxMins) * 100, 100);
                  return (
                    <div key={day.date} className="chart-bar-group">
                      <div className="chart-bar-value">{day.durationMinutes}m</div>
                      <div className="chart-bar-track">
                        <div
                          className="chart-bar-fill"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <div className="chart-bar-label">{day.dayName}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right section: Planner Calendar and Shortcuts */}
            <div className="dashboard-planner-preview glass-panel">
              <h3>Upcoming Schedule</h3>
              <div className="schedule-section">
                <h4>Today's Tasks ({activeTodayTasks.length})</h4>
                {activeTodayTasks.length === 0 ? (
                  <p className="empty-text">No study tasks due today. Sweet! 🎉</p>
                ) : (
                  <div className="preview-list">
                    {activeTodayTasks.map((t) => (
                      <div key={t.id} className="preview-item">
                        <span className={`preview-priority preview-priority--${t.priority.toLowerCase()}`} />
                        <span className="preview-title">{t.title}</span>
                        <span className="preview-subject">{t.subject}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="schedule-section">
                <h4>Due This Week ({activeWeekTasks.length})</h4>
                {activeWeekTasks.length === 0 ? (
                  <p className="empty-text">No tasks due this week.</p>
                ) : (
                  <div className="preview-list">
                    {activeWeekTasks.slice(0, 3).map((t) => (
                      <div key={t.id} className="preview-item">
                        <span className={`preview-priority preview-priority--${t.priority.toLowerCase()}`} />
                        <span className="preview-title">{t.title}</span>
                        <span className="preview-subject">{t.subject}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button className="btn btn--primary w-100" onClick={() => setActivePage('planner')}>
                Go to Study Planner 📅
              </button>
            </div>
          </div>

          <div className="dashboard-achievements glass-panel">
            <h3>Badges & Achievements 🏆</h3>
            {stats.achievements.length === 0 ? (
              <p className="empty-text">Unlock achievements by focusing with the Pomodoro timer! ⏱️</p>
            ) : (
              <div className="achievements-list">
                {stats.achievements.map((ach) => (
                  <div key={ach.id} className="achievement-badge glass-panel">
                    <span className="achievement-icon">🎖️</span>
                    <div className="achievement-details">
                      <span className="achievement-title">{ach.title}</span>
                      <span className="achievement-desc">{ach.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
