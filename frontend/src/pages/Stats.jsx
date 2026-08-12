import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { usePlanner } from '../context/PlannerContext';

export const Stats = () => {
  const { tasks } = usePlanner();
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
    tasksCompleted: 0,
    tasksRemaining: 0,
    totalStudyTimeMinutes: 0,
    streak: 0,
    dailyStats: [],
    achievements: [],
  });
  const [subjectStats, setSubjectStats] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [dashData, subjData] = await Promise.all([
          api.get('/stats/dashboard'),
          api.get('/stats/subjects'),
        ]);
        setDashboardStats(dashData);
        setSubjectStats(subjData);
      } catch (error) {
        console.error('Error fetching statistics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [tasks]);

  // Calculations for graphs
  const maxDailyMinutes = dashboardStats.dailyStats.reduce(
    (max, curr) => (curr.durationMinutes > max ? curr.durationMinutes : max),
    10
  );

  const totalSubjectMinutes = subjectStats.reduce((acc, curr) => acc + curr.durationMinutes, 0);

  // ----------------------------------------------------
  // MEMBER 3 - PROGRESS & STATISTICS TASKS
  // Teammate 2 needs to implement:
  // 1. Complex progress analytics algorithms.
  // 2. High-fidelity graphical rendering (e.g., HTML Canvas, SVG graphs, or D3).
  // 3. Subject-wise study percentage breakdowns.
  // 4. Streaks logic tracking.
  // 5. Unlocking achievements/badges based on study criteria.
  // ----------------------------------------------------

  return (
    <div className="stats-page">
      <div className="stats-header">
        <h1>Progress & Statistics 📈</h1>
        <p className="text-muted">Analyze your study durations, completion statistics, and unlocked achievements.</p>
      </div>

      {loading ? (
        <div className="stats-loading shimmer glass-panel" style={{ height: '350px' }} />
      ) : (
        <div className="stats-layout-grid">
          {/* Section: Daily Trends Chart */}
          <div className="stats-card-main glass-panel">
            <h3>Daily Study Trends (Minutes)</h3>
            <div className="bar-chart-container" style={{ minHeight: '240px', marginTop: '1.5rem' }}>
              {dashboardStats.dailyStats.map((day) => {
                const heightPct = Math.min((day.durationMinutes / maxDailyMinutes) * 100, 100);
                return (
                  <div key={day.date} className="chart-bar-group">
                    <div className="chart-bar-value">{day.durationMinutes}m</div>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <div className="chart-bar-label">{day.dayName}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Subject Distribution */}
          <div className="stats-card-sidebar glass-panel">
            <h3>Subject Distribution</h3>
            {subjectStats.length === 0 ? (
              <p className="empty-text" style={{ marginTop: '2rem' }}>No study sessions recorded yet.</p>
            ) : (
              <div className="subject-bars-list" style={{ marginTop: '1.5rem' }}>
                {subjectStats.map((item) => {
                  const pct = totalSubjectMinutes > 0 ? Math.round((item.durationMinutes / totalSubjectMinutes) * 100) : 0;
                  return (
                    <div key={item.subject} className="subject-progress-row">
                      <div className="subject-info-row">
                        <span className="subject-name">{item.subject}</span>
                        <span className="subject-value">{item.durationMinutes}m ({pct}%)</span>
                      </div>
                      <div className="progress-track-bar">
                        <div className="progress-fill-bar" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: Achievements List */}
          <div className="stats-card-footer glass-panel col-12">
            <h3>Achievements & Badges ({dashboardStats.achievements.length})</h3>
            <div className="badges-showcase" style={{ marginTop: '1.5rem' }}>
              {/* Unlocked Badges */}
              {dashboardStats.achievements.map((ach) => (
                <div key={ach.id} className="badge-item glass-panel badge-item--unlocked">
                  <span className="badge-medal-icon">🏆</span>
                  <div className="badge-details">
                    <div className="badge-title">{ach.title}</div>
                    <div className="badge-desc">{ach.description}</div>
                    <div className="badge-date">Unlocked: {new Date(ach.unlockedAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}

              {/* Locked Mock Badges for illustration */}
              <div className="badge-item glass-panel badge-item--locked">
                <span className="badge-medal-icon">🔒</span>
                <div className="badge-details">
                  <div className="badge-title">Ultimate Scholar</div>
                  <div className="badge-desc">Focus for a total of 1000 minutes.</div>
                </div>
              </div>

              <div className="badge-item glass-panel badge-item--locked">
                <span className="badge-medal-icon">🔒</span>
                <div className="badge-details">
                  <div className="badge-title">Weekly Warrior</div>
                  <div className="badge-desc">Maintain a 7-day focus streak.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Guidelines note box */}
          <div className="developer-note col-12">
            <h5>💡 Note for Teammate 3 (Member 3)</h5>
            <p>
              This view handles querying endpoints and has stubs for streaks, daily focus trends, and subject-wise logs.
              Here are ways to advance this:
            </p>
            <ul>
              <li>Replace standard HTML/SVG bars with a dedicated charting library (like ChartJS, Recharts, or ApexCharts) to render line graphs.</li>
              <li>Add customized animations for achievements unlocks (e.g. CSS confetti or popup dialog cards).</li>
              <li>Implement filtering statistical viewports (e.g. toggle between Last 7 Days, Last 30 Days, or Semester).</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
export default Stats;
