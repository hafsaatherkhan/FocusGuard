const prisma = require('../prisma');

exports.getMetrics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Default metrics if not found
    let userStats = await prisma.userStats.findUnique({ where: { userId } });
    if (!userStats) {
      userStats = await prisma.userStats.create({ data: { userId } });
    }

    // Today's boundaries
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Month's boundaries
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      todaySessionsCount,
      todayFocusData,
      monthFocusData,
      allTimeData,
      todayDistractionData
    ] = await Promise.all([
      prisma.focusSession.count({ where: { userId, date: { gte: startOfToday } } }),
      prisma.focusSession.aggregate({ where: { userId, date: { gte: startOfToday } }, _sum: { duration: true } }),
      prisma.focusSession.aggregate({ where: { userId, date: { gte: startOfMonth } }, _sum: { duration: true } }),
      prisma.focusSession.aggregate({ where: { userId }, _avg: { duration: true }, _max: { duration: true } }),
      prisma.websiteUsage.aggregate({ where: { userId, date: { gte: startOfToday } }, _sum: { timeSpent: true } })
    ]);

    const todayFocusTime = todayFocusData._sum.duration || 0;
    const monthlyFocusTime = monthFocusData._sum.duration || 0;
    const averageFocusTime = allTimeData._avg.duration || 0;
    const longestSession = allTimeData._max.duration || 0;
    const todayDistractionTime = todayDistractionData._sum.timeSpent || 0;

    let focusScore = 0;
    if (todayFocusTime + todayDistractionTime > 0) {
      focusScore = Math.round((todayFocusTime / (todayFocusTime + todayDistractionTime)) * 100);
    } else if (todayFocusTime > 0) {
      focusScore = 100;
    }

    res.json({
      totalFocusTime: userStats.totalFocusTime,
      todayFocusTime,
      monthlyFocusTime,
      averageFocusTime,
      longestSession,
      blocksPrevented: userStats.blocksPrevented,
      todaySessions: todaySessionsCount,
      currentStreak: userStats.currentStreak,
      focusScore
    });
  } catch (error) {
    next(error);
  }
};

exports.getUsage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const usage = await prisma.websiteUsage.findMany({
      where: { userId, date: { gte: startOfToday } },
      orderBy: { timeSpent: 'desc' },
      take: 5
    });

    res.json(usage);
  } catch (error) {
    next(error);
  }
};

exports.getWeeklyAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const weeklyData = [];
    
    // Generate past 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      
      const nextD = new Date(d);
      nextD.setDate(nextD.getDate() + 1);

      const [sessions, distractions] = await Promise.all([
        prisma.focusSession.aggregate({
          where: { userId, date: { gte: d, lt: nextD } },
          _sum: { duration: true }
        }),
        prisma.websiteUsage.aggregate({
          where: { userId, date: { gte: d, lt: nextD } },
          _sum: { timeSpent: true }
        })
      ]);
      
      weeklyData.push({
        date: d.toISOString().split('T')[0],
        duration: sessions._sum.duration || 0,
        distraction: distractions._sum.timeSpent || 0
      });
    }

    res.json(weeklyData);
  } catch (error) {
    next(error);
  }
};

exports.getAchievements = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const achievements = await prisma.achievement.findMany({
      where: { userId },
      orderBy: { date: 'desc' }
    });
    res.json(achievements);
  } catch (error) {
    next(error);
  }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 10
    });
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

exports.syncSession = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { duration, score } = req.body;
    
    if (duration == null || score == null) {
      return res.status(400).json({ message: 'duration and score are required' });
    }
    
    await prisma.focusSession.create({
      data: {
        userId,
        duration,
        score
      }
    });
    
    let userStats = await prisma.userStats.findUnique({ where: { userId } });
    if (!userStats) {
      await prisma.userStats.create({ data: { userId, totalFocusTime: duration } });
    } else {
      await prisma.userStats.update({
        where: { userId },
        data: { totalFocusTime: userStats.totalFocusTime + duration }
      });
    }
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.syncUsage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { domain, timeSpent } = req.body;
    
    if (!domain || timeSpent == null) {
      return res.status(400).json({ message: 'domain and timeSpent are required' });
    }
    
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    
    const existingUsage = await prisma.websiteUsage.findFirst({
      where: {
        userId,
        domain,
        date: { gte: startOfToday }
      }
    });
    
    if (existingUsage) {
      await prisma.websiteUsage.update({
        where: { id: existingUsage.id },
        data: { timeSpent: existingUsage.timeSpent + timeSpent }
      });
    } else {
      await prisma.websiteUsage.create({
        data: {
          userId,
          domain,
          timeSpent
        }
      });
    }
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
