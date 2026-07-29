const prisma = require('../prisma');

exports.getSettings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    let settings = await prisma.userSettings.findUnique({ where: { userId } });
    
    // Default settings if first time
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId,
          blocklist: [],
          quotes: [],
          preferences: {
            strictMode: true,
            darkMode: false,
            dailyReminder: true,
            syncSettings: true,
            dailyLimit: 3600 // default limit
          }
        }
      });
    }

    res.json(settings);
  } catch (error) {
    next(error);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { blocklist, quotes, preferences } = req.body;

    const updatedSettings = await prisma.userSettings.upsert({
      where: { userId },
      update: {
        ...(blocklist && { blocklist }),
        ...(quotes && { quotes }),
        ...(preferences && { preferences }) // Prisma handles JSON updates at the root level, meaning it replaces the object
      },
      create: {
        userId,
        blocklist: blocklist || [],
        quotes: quotes || [],
        preferences: preferences || {}
      }
    });

    res.json(updatedSettings);
  } catch (error) {
    next(error);
  }
};
