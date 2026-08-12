/**
 * Filters a list of study tasks based on subject and priority.
 *
 * @param {Array} tasks - List of task objects
 * @param {Object} filters - Filter criteria { subject, priority }
 * @returns {Array} Filtered task list
 */
export const filterTasks = (tasks, filters) => {
  if (!Array.isArray(tasks)) return [];
  
  return tasks.filter((task) => {
    // Subject filter (case insensitive substring match)
    if (filters.subject && task.subject) {
      const query = filters.subject.toLowerCase().trim();
      const subject = task.subject.toLowerCase();
      if (!subject.includes(query)) {
        return false;
      }
    }
    
    // Priority filter (exact match)
    if (filters.priority) {
      if (task.priority.toUpperCase() !== filters.priority.toUpperCase()) {
        return false;
      }
    }
    
    return true;
  });
};

/**
 * Sorts a list of study tasks.
 *
 * @param {Array} tasks - List of task objects
 * @param {string} sortBy - Field name ('deadline', 'priority', 'estimatedHours', 'createdAt')
 * @param {string} sortOrder - Sort direction ('asc', 'desc')
 * @returns {Array} Sorted task list
 */
export const sortTasks = (tasks, sortBy, sortOrder = 'asc') => {
  if (!Array.isArray(tasks)) return [];

  const multiplier = sortOrder === 'desc' ? -1 : 1;

  const priorityWeights = {
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
  };

  return [...tasks].sort((a, b) => {
    if (sortBy === 'deadline') {
      const dateA = new Date(a.deadline);
      const dateB = new Date(b.deadline);
      return (dateA - dateB) * multiplier;
    }

    if (sortBy === 'priority') {
      const weightA = priorityWeights[a.priority.toUpperCase()] || 0;
      const weightB = priorityWeights[b.priority.toUpperCase()] || 0;
      return (weightA - weightB) * multiplier;
    }

    if (sortBy === 'estimatedHours') {
      return (a.estimatedHours - b.estimatedHours) * multiplier;
    }

    if (sortBy === 'createdAt') {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return (dateA - dateB) * multiplier;
    }

    return 0;
  });
};
