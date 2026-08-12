import React, { useState, useEffect, useRef } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { api } from '../utils/api';

export const Focus = () => {
  const { tasks, fetchTasks } = usePlanner();
  const activeTasks = tasks.filter((t) => !t.isCompleted);

  // ----------------------------------------------------
  // MEMBER 2 - POMODORO TIMER TASK RESPONSIBILITIES
  // Teammate 1 needs to implement the logic for these:
  // 1. Timer countdown state and tick effects.
  // 2. Play, Pause, Resume, and Reset controls.
  // 3. Audio signals or notifications on session transitions.
  // 4. Session types (Work, Short Break, Long Break, Custom).
  // 5. Selecting a Task from dropdown and logging completed sessions to the backend.
  // ----------------------------------------------------

  const [mode, setMode] = useState('WORK'); // WORK, SHORT_BREAK, LONG_BREAK, CUSTOM
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [customMinutes, setCustomMinutes] = useState(25);
  
  // Timer numerical states
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  // Helper values to map durations
  const getModeDuration = (type) => {
    switch (type) {
      case 'WORK': return 25 * 60;
      case 'SHORT_BREAK': return 5 * 60;
      case 'LONG_BREAK': return 15 * 60;
      case 'CUSTOM': return customMinutes * 60;
      default: return 25 * 60;
    }
  };

  // Update timer seconds when mode shifts
  useEffect(() => {
    setSecondsLeft(getModeDuration(mode));
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [mode, customMinutes]);

  // Tick effect
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTimerComplete = async () => {
    alert('⏱️ Focus session complete! Great job. Logging session...');
    
    // Calculate actual study duration logged
    const duration = getModeDuration(mode);
    
    // Find selected task properties
    const linkedTask = tasks.find((t) => t.id === selectedTaskId);
    const subject = linkedTask ? linkedTask.subject : 'General Focus';

    try {
      await api.post('/sessions', {
        taskId: selectedTaskId || null,
        durationSec: duration,
        subject,
      });
      fetchTasks(); // Refresh planner details to show update logged times
    } catch (error) {
      console.error('Failed to auto-record study session:', error);
    }
  };

  const handleStartPause = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSecondsLeft(getModeDuration(mode));
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="focus-page">
      <div className="focus-header">
        <h1>Focus & Pomodoro Timer ⏱️</h1>
        <p className="text-muted">Avoid distractions and track focused study sessions against specific tasks.</p>
      </div>

      <div className="focus-layout-grid">
        {/* Left: Timer Display */}
        <div className="timer-panel glass-panel glass-panel--glow">
          <div className="timer-modes">
            <button
              className={`mode-btn ${mode === 'WORK' ? 'mode-btn--active' : ''}`}
              onClick={() => setMode('WORK')}
            >
              🎯 Focus (25m)
            </button>
            <button
              className={`mode-btn ${mode === 'SHORT_BREAK' ? 'mode-btn--active' : ''}`}
              onClick={() => setMode('SHORT_BREAK')}
            >
              ☕ Short Break (5m)
            </button>
            <button
              className={`mode-btn ${mode === 'LONG_BREAK' ? 'mode-btn--active' : ''}`}
              onClick={() => setMode('LONG_BREAK')}
            >
              🌴 Long Break (15m)
            </button>
            <button
              className={`mode-btn ${mode === 'CUSTOM' ? 'mode-btn--active' : ''}`}
              onClick={() => setMode('CUSTOM')}
            >
              ⚙️ Custom
            </button>
          </div>

          {mode === 'CUSTOM' && (
            <div className="custom-input-group">
              <label className="form-label">Custom Duration (Minutes): </label>
              <input
                type="number"
                min="1"
                max="180"
                className="form-input form-input--sm"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>
          )}

          <div className="timer-display-circle">
            <span className="timer-countdown">{formatTime(secondsLeft)}</span>
            <span className="timer-status-text">{isActive ? 'STAY FOCUSED' : 'PAUSED'}</span>
          </div>

          <div className="timer-controls">
            <button className={`btn btn--lg ${isActive ? 'btn--secondary' : 'btn--primary'}`} onClick={handleStartPause}>
              {isActive ? '⏸️ Pause' : '▶️ Start Focus'}
            </button>
            <button className="btn btn--secondary btn--lg" onClick={handleReset}>
              🔄 Reset
            </button>
          </div>
        </div>

        {/* Right: Session Integration Settings */}
        <div className="focus-settings glass-panel">
          <h3>Session Configuration</h3>
          <p className="text-muted small">Link this focus session to an active planner task to log time correctly.</p>

          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label className="form-label">Link to Task</label>
            <select
              className="form-input"
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
            >
              <option value="">-- No Linked Task (General Study) --</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.subject})
                </option>
              ))}
            </select>
          </div>

          <div className="developer-note">
            <h5>💡 Note for Teammate 2 (Member 2)</h5>
            <p>
              This component contains the base layout and wiring to bind to tasks and trigger API logs on completion.
              You can improve:
            </p>
            <ul>
              <li>Adding HTML5 audio bells or sounds on countdown expiry.</li>
              <li>Implementing a visual circular SVG progress ring surrounding the time.</li>
              <li>Adding statistics updates on completion without page refreshes.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Focus;
