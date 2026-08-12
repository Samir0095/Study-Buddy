import prisma from '../utils/db.js';

export const getTasks = async (req, res) => {
  try {
    const { subject, priority, isCompleted, sortBy, sortOrder } = req.query;

    const where = {
      userId: req.userId,
    };

    // Filter by completion status
    if (isCompleted !== undefined) {
      where.isCompleted = isCompleted === 'true';
    }

    // Filter by subject
    if (subject) {
      where.subject = {
        contains: subject,
      };
    }

    // Filter by priority
    if (priority) {
      where.priority = priority.toUpperCase();
    }

    // Sort configurations
    const allowedSortFields = ['deadline', 'priority', 'estimatedHours', 'createdAt'];
    const activeSortField = allowedSortFields.includes(sortBy) ? sortBy : 'deadline';
    const activeSortOrder = sortOrder === 'desc' ? 'desc' : 'asc';

    // Priority mapping helper for sorting
    let orderBy = {};
    if (activeSortField === 'priority') {
      // In SQLite/Prisma sorting enums directly follows alphabetical order or enum sequence.
      // We'll return it and handle custom ordering on frontend or default database sort.
      orderBy = { priority: activeSortOrder };
    } else {
      orderBy = { [activeSortField]: activeSortOrder };
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy,
    });

    return res.json(tasks);
  } catch (error) {
    console.error('Fetch tasks error:', error);
    return res.status(500).json({ error: 'Internal server error fetching tasks' });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, subject, deadline, priority, estimatedHours } = req.body;

    if (!title || !subject || !deadline || !priority || estimatedHours === undefined) {
      return res.status(400).json({ error: 'Title, subject, deadline, priority, and estimated hours are required' });
    }

    const estHoursFloat = parseFloat(estimatedHours);
    if (isNaN(estHoursFloat) || estHoursFloat <= 0) {
      return res.status(400).json({ error: 'Estimated hours must be a positive number' });
    }

    const parsedDeadline = new Date(deadline);
    if (isNaN(parsedDeadline.getTime())) {
      return res.status(400).json({ error: 'Invalid deadline date format' });
    }

    const allowedPriorities = ['LOW', 'MEDIUM', 'HIGH'];
    if (!allowedPriorities.includes(priority.toUpperCase())) {
      return res.status(400).json({ error: 'Priority must be LOW, MEDIUM, or HIGH' });
    }

    const task = await prisma.task.create({
      data: {
        userId: req.userId,
        title: title.trim(),
        description: description ? description.trim() : null,
        subject: subject.trim(),
        deadline: parsedDeadline,
        priority: priority.toUpperCase(),
        estimatedHours: estHoursFloat,
      },
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({ error: 'Internal server error creating task' });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, subject, deadline, priority, estimatedHours, isCompleted } = req.body;

    // Check if task exists and belongs to user
    const task = await prisma.task.findFirst({
      where: { id, userId: req.userId },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }

    const updateData = {};

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description ? description.trim() : null;
    if (subject !== undefined) updateData.subject = subject.trim();
    if (isCompleted !== undefined) updateData.isCompleted = !!isCompleted;

    if (deadline !== undefined) {
      const parsedDeadline = new Date(deadline);
      if (isNaN(parsedDeadline.getTime())) {
        return res.status(400).json({ error: 'Invalid deadline date format' });
      }
      updateData.deadline = parsedDeadline;
    }

    if (priority !== undefined) {
      const allowedPriorities = ['LOW', 'MEDIUM', 'HIGH'];
      if (!allowedPriorities.includes(priority.toUpperCase())) {
        return res.status(400).json({ error: 'Priority must be LOW, MEDIUM, or HIGH' });
      }
      updateData.priority = priority.toUpperCase();
    }

    if (estimatedHours !== undefined) {
      const estHoursFloat = parseFloat(estimatedHours);
      if (isNaN(estHoursFloat) || estHoursFloat <= 0) {
        return res.status(400).json({ error: 'Estimated hours must be a positive number' });
      }
      updateData.estimatedHours = estHoursFloat;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    return res.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    return res.status(500).json({ error: 'Internal server error updating task' });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if task exists and belongs to user
    const task = await prisma.task.findFirst({
      where: { id, userId: req.userId },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }

    await prisma.task.delete({
      where: { id },
    });

    return res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    return res.status(500).json({ error: 'Internal server error deleting task' });
  }
};
