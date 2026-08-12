import prisma from '../utils/db.js';

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId;

    // 1. Fetch count of completed and active tasks
    const completedTasksCount = await prisma.task.count({
      where: { userId, isCompleted: true },
    });

    const activeTasksCount = await prisma.task.count({
      where: { userId, isCompleted: false },
    });

    // 2. Fetch all user study sessions to calculate total time and streaks
    const sessions = await prisma.studySession.findMany({
      where: { userId },
      select: { durationSec: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    const totalStudyTimeSec = sessions.reduce((acc, curr) => acc + curr.durationSec, 0);

    // 3. Calculate streak
    let streak = 0;
    if (sessions.length > 0) {
      // Get unique dates in local time zone formatted as YYYY-MM-DD
      const uniqueDates = Array.from(
        new Set(
          sessions.map((s) => {
            const date = new Date(s.createdAt);
            // Simple YYYY-MM-DD format
            return date.toISOString().split('T')[0];
          })
        )
      ).sort((a, b) => new Date(b) - new Date(a)); // Descending order (latest first)

      const todayStr = new Date().toISOString().split('T')[0];
      const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      // Streak is active only if there is a session today or yesterday
      if (uniqueDates[0] === todayStr || uniqueDates[0] === yesterdayStr) {
        streak = 1;
        for (let i = 0; i < uniqueDates.length - 1; i++) {
          const current = new Date(uniqueDates[i]);
          const next = new Date(uniqueDates[i + 1]);
          const diffTime = Math.abs(current - next);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            streak++;
          } else if (diffDays > 1) {
            break; // Streak broken
          }
        }
      }
    }

    // 4. Daily study statistics for the last 7 calendar days
    const dailyStats = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      // Sum sessions on this day
      const daySessions = sessions.filter((s) => {
        return new Date(s.createdAt).toISOString().split('T')[0] === dateStr;
      });
      const totalSec = daySessions.reduce((acc, curr) => acc + curr.durationSec, 0);
      dailyStats.push({
        date: dateStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        durationMinutes: Math.round(totalSec / 60),
      });
    }

    // 5. Fetch achievements
    const achievements = await prisma.achievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' },
    });

    return res.json({
      tasksCompleted: completedTasksCount,
      tasksRemaining: activeTasksCount,
      totalStudyTimeMinutes: Math.round(totalStudyTimeSec / 60),
      streak,
      dailyStats,
      achievements,
    });
  } catch (error) {
    console.error('Fetch dashboard stats error:', error);
    return res.status(500).json({ error: 'Internal server error calculating stats' });
  }
};

export const getSubjectStats = async (req, res) => {
  try {
    const userId = req.userId;

    const sessions = await prisma.studySession.findMany({
      where: { userId },
      select: { subject: true, durationSec: true },
    });

    // Group study sessions by subject
    const subjectMap = {};
    sessions.forEach((s) => {
      const subj = s.subject || 'Uncategorized';
      if (!subjectMap[subj]) {
        subjectMap[subj] = 0;
      }
      subjectMap[subj] += s.durationSec;
    });

    const subjectStats = Object.keys(subjectMap).map((subj) => ({
      subject: subj,
      durationMinutes: Math.round(subjectMap[subj] / 60),
    }));

    return res.json(subjectStats);
  } catch (error) {
    console.error('Fetch subject stats error:', error);
    return res.status(500).json({ error: 'Internal server error fetching subject stats' });
  }
};
