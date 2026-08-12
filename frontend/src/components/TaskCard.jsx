import React from 'react';
import { usePlanner } from '../context/PlannerContext';

export const TaskCard = ({ task, onEdit, totalSessions = [] }) => {
  const { toggleTaskComplete, deleteTask } = usePlanner();

  // Filter study sessions linked to this task to sum total logged focus time
  const taskSessions = totalSessions.filter((s) => s.taskId === task.id);
  const totalSeconds = taskSessions.reduce((acc, curr) => acc + curr.durationSec, 0);
  const totalMinutesStr = Math.round(totalSeconds / 60);

  const priorityClass = `badge badge--${task.priority.toLowerCase()}`;
  const isExpired = new Date(task.deadline) < new Date() && !task.isCompleted;

  const formattedDeadline = new Date(task.deadline).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className={`task-card glass-panel ${task.isCompleted ? 'task-card--completed' : ''} ${isExpired ? 'task-card--overdue' : ''}`}>
      <div className="task-card-accent" />
      
      <div className="task-card-header">
        <label className="task-checkbox-container">
          <input
            type="checkbox"
            checked={task.isCompleted}
            onChange={() => toggleTaskComplete(task.id, task.isCompleted)}
          />
          <span className="task-checkmark" />
        </label>
        
        <div className="task-card-title-group">
          <h4 className="task-title">{task.title}</h4>
          <span className="task-subject">📚 {task.subject}</span>
        </div>
        
        <span className={priorityClass}>{task.priority}</span>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-card-metadata">
        <div className="metadata-item">
          <span className="metadata-label">Deadline:</span>
          <span className={`metadata-value ${isExpired ? 'metadata-value--alert' : ''}`}>
            📅 {formattedDeadline} {isExpired && ' (Overdue)'}
          </span>
        </div>

        <div className="metadata-item">
          <span className="metadata-label">Est. Time:</span>
          <span className="metadata-value">⏳ {task.estimatedHours} hrs</span>
        </div>

        <div className="metadata-item">
          <span className="metadata-label">Logged Focus:</span>
          <span className="metadata-value">⏱️ {totalMinutesStr} mins</span>
        </div>
      </div>

      <div className="task-card-actions">
        <button className="btn btn--secondary btn--xs" onClick={() => onEdit(task)}>
          ✏️ Edit
        </button>
        <button className="btn btn--danger btn--xs" onClick={() => {
          if (window.confirm('Are you sure you want to delete this task?')) {
            deleteTask(task.id);
          }
        }}>
          🗑️ Delete
        </button>
      </div>
    </div>
  );
};
