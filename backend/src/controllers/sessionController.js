import prisma from '../utils/db.js';

export const getSessions = async (req, res) => {
  try {
    const sessions = await prisma.studySession.findMany({
      where: { userId: req.userId },
      include: {
        task: {
          select: { title: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(sessions);
  } catch (error) {
    console.error('Fetch sessions error:', error);
    return res.status(500).json({ error: 'Internal server error fetching sessions' });
  }
};

export const createSession = async (req, res) => {
  try {
    const { taskId, durationSec, subject } = req.body;

    const duration = parseInt(durationSec);
    if (isNaN(duration) || duration <= 0) {
      return res.status(400).json({ error: 'Duration must be a positive integer representing seconds.' });
    }

    if (!subject || subject.trim() === '') {
      return res.status(400).json({ error: 'Subject is required.' });
    }

    // Verify task if provided
    if (taskId) {
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId: req.userId },
      });
      if (!task) {
        return res.status(404).json({ error: 'Linked task not found or unauthorized.' });
      }
    }

    const session = await prisma.studySession.create({
      data: {
        userId: req.userId,
        taskId: taskId || null,
        durationSec: duration,
        subject: subject.trim(),
      },
    });

    // Check for streak-based achievements (Stubbed interface logic for Member 3 integration)
    // For example, if total sessions >= 5, unlock an achievement.
    const sessionCount = await prisma.studySession.count({
      where: { userId: req.userId }
    });

    if (sessionCount === 1) {
      await prisma.achievement.create({
        data: {
          userId: req.userId,
          title: 'First Focus Session',
          description: 'Completed your very first focus session on Study Buddy!'
        }
      }).catch(() => {}); // Graceful catch if duplicate unique title constraints apply later
    } else if (sessionCount === 10) {
      await prisma.achievement.create({
        data: {
          userId: req.userId,
          title: 'Deep Work Discipline',
          description: 'Completed 10 focus sessions!'
        }
      }).catch(() => {});
    }

    return res.status(201).json(session);
  } catch (error) {
    console.error('Create session error:', error);
    return res.status(500).json({ error: 'Internal server error creating session' });
  }
};
