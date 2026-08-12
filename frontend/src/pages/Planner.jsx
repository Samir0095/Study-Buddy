import React, { useState, useEffect } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { TaskCard } from '../components/TaskCard';
import { Modal } from '../components/Modal';
import { api } from '../utils/api';

export const Planner = () => {
  const {
    tasks,
    loadingTasks,
    filters,
    setFilters,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    createTask,
    updateTask,
  } = usePlanner();

  const [sessions, setSessions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    deadline: '',
    priority: 'MEDIUM',
    estimatedHours: '2',
  });

  // Fetch sessions to log minutes on cards
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const data = await api.get('/sessions');
        setSessions(data);
      } catch (error) {
        console.error('Error fetching sessions in planner:', error);
      }
    };
    fetchSessions();
  }, [tasks]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setFormError('');
    setFormData({
      title: '',
      description: '',
      subject: '',
      deadline: '',
      priority: 'MEDIUM',
      estimatedHours: '2',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormError('');
    // Format deadline to YYYY-MM-DD for standard input validation type
    const formattedDate = new Date(task.deadline).toISOString().split('T')[0];
    setFormData({
      title: task.title,
      description: task.description || '',
      subject: task.subject,
      deadline: formattedDate,
      priority: task.priority,
      estimatedHours: task.estimatedHours.toString(),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title || !formData.subject || !formData.deadline || !formData.priority || !formData.estimatedHours) {
      setFormError('All fields marked with * are required.');
      return;
    }

    const hours = parseFloat(formData.estimatedHours);
    if (isNaN(hours) || hours <= 0) {
      setFormError('Estimated hours must be a positive number.');
      return;
    }

    try {
      if (editingTask) {
        await updateTask(editingTask.id, formData);
      } else {
        await createTask(formData);
      }
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Error saving task. Please try again.');
    }
  };

  const activeTasks = tasks.filter((t) => !t.isCompleted);
  const completedTasks = tasks.filter((t) => t.isCompleted);

  return (
    <div className="planner-page">
      <div className="planner-header">
        <div>
          <h1>Study Planner 📅</h1>
          <p className="text-muted">Set academic tasks, estimate hours, and organize your schedules.</p>
        </div>
        <button className="btn btn--primary" onClick={openCreateModal}>
          ➕ Create Study Task
        </button>
      </div>

      {/* Filter and Sort bar */}
      <div className="planner-controls glass-panel">
        <div className="filter-group-inline">
          <div className="control-item">
            <label className="form-label">Subject</label>
            <input
              type="text"
              name="subject"
              className="form-input form-input--sm"
              value={filters.subject}
              onChange={handleFilterChange}
              placeholder="e.g. Maths, DBMS"
            />
          </div>

          <div className="control-item">
            <label className="form-label">Priority</label>
            <select
              name="priority"
              className="form-input form-input--sm"
              value={filters.priority}
              onChange={handleFilterChange}
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div className="control-item">
            <label className="form-label">Status</label>
            <select
              name="isCompleted"
              className="form-input form-input--sm"
              value={filters.isCompleted}
              onChange={handleFilterChange}
            >
              <option value="all">All Tasks</option>
              <option value="active">Active Tasks</option>
              <option value="completed">Completed Tasks</option>
            </select>
          </div>
        </div>

        <div className="sort-group-inline">
          <div className="control-item">
            <label className="form-label">Sort By</label>
            <select
              className="form-input form-input--sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="deadline">Deadline</option>
              <option value="priority">Priority</option>
              <option value="estimatedHours">Estimated Time</option>
              <option value="createdAt">Date Created</option>
            </select>
          </div>

          <button
            className="btn btn--secondary sort-order-btn"
            onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            title="Toggle Sort Order"
          >
            {sortOrder === 'asc' ? '🔼 Ascending' : '🔽 Descending'}
          </button>
        </div>
      </div>

      {loadingTasks ? (
        <div className="planner-loading shimmer glass-panel" style={{ height: '200px' }} />
      ) : (
        <div className="planner-lists-container">
          {filters.isCompleted !== 'completed' && (
            <div className="planner-column">
              <h2>Active Tasks ({activeTasks.length})</h2>
              {activeTasks.length === 0 ? (
                <div className="empty-state glass-panel">
                  <span className="empty-icon">📝</span>
                  <p>No active study tasks. Ready to plan some work?</p>
                  <button className="btn btn--primary btn--sm" onClick={openCreateModal}>
                    Add your first task
                  </button>
                </div>
              ) : (
                <div className="tasks-grid">
                  {activeTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={openEditModal}
                      totalSessions={sessions}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {filters.isCompleted !== 'active' && (
            <div className="planner-column">
              <h2>Completed Tasks ({completedTasks.length})</h2>
              {completedTasks.length === 0 ? (
                <div className="empty-state glass-panel">
                  <span className="empty-icon">✅</span>
                  <p>No tasks completed yet. Start focusing to cross items off!</p>
                </div>
              ) : (
                <div className="tasks-grid">
                  {completedTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={openEditModal}
                      totalSessions={sessions}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Task Creation & Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? 'Edit Study Task' : 'Create New Study Task'}
      >
        <form onSubmit={handleSubmit} className="task-form">
          {formError && <div className="form-alert form-alert--error">{formError}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="task-title">Task Title *</label>
            <input
              type="text"
              id="task-title"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g. Study DBMS Transaction Control"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group col-6">
              <label className="form-label" htmlFor="task-subject">Subject *</label>
              <input
                type="text"
                id="task-subject"
                name="subject"
                className="form-input"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="e.g. DBMS, Calculus"
                required
              />
            </div>

            <div className="form-group col-6">
              <label className="form-label" htmlFor="task-priority">Priority *</label>
              <select
                id="task-priority"
                name="priority"
                className="form-input"
                value={formData.priority}
                onChange={handleInputChange}
                required
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group col-6">
              <label className="form-label" htmlFor="task-deadline">Deadline Date *</label>
              <input
                type="date"
                id="task-deadline"
                name="deadline"
                className="form-input"
                value={formData.deadline}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group col-6">
              <label className="form-label" htmlFor="task-hours">Est. Focus Hours *</label>
              <input
                type="number"
                id="task-hours"
                name="estimatedHours"
                className="form-input"
                value={formData.estimatedHours}
                onChange={handleInputChange}
                step="0.5"
                min="0.5"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-desc">Description (Optional)</label>
            <textarea
              id="task-desc"
              name="description"
              className="form-input"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Add details, notes, or subtasks..."
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn--secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
