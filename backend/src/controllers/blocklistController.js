const prisma = require('../prisma');

exports.getBlocklist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const settings = await prisma.userSettings.findUnique({ where: { userId } });
    
    if (!settings) {
      return res.json([]);
    }
    
    res.json(settings.blocklist || []);
  } catch (error) {
    next(error);
  }
};

exports.addDomain = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let { domain, limit } = req.body;
    
    if (!domain) {
      return res.status(400).json({ message: 'Domain is required' });
    }
    
    domain = domain.trim().toLowerCase();
    
    // Fetch current to check if it exists
    let settings = await prisma.userSettings.findUnique({ where: { userId } });
    if (!settings) {
      // Create settings if not exist
      settings = await prisma.userSettings.create({
        data: {
          userId,
          blocklist: [domain],
          quotes: [],
          preferences: { siteLimits: limit != null ? { [domain]: Number(limit) } : {} }
        }
      });
      return res.json(settings.blocklist);
    }
    
    const prefs = (settings.preferences && typeof settings.preferences === 'object') ? settings.preferences : {};
    const siteLimits = prefs.siteLimits || {};
    if (limit != null) {
      siteLimits[domain] = Number(limit);
    } else {
      delete siteLimits[domain];
    }
    
    const dataToUpdate = { preferences: { ...prefs, siteLimits } };
    if (!settings.blocklist.includes(domain)) {
      dataToUpdate.blocklist = { push: domain };
    }
    
    const updatedSettings = await prisma.userSettings.update({
      where: { userId },
      data: dataToUpdate
    });
    
    res.json(updatedSettings.blocklist);
  } catch (error) {
    next(error);
  }
};

exports.removeDomain = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { domain } = req.params;
    
    const settings = await prisma.userSettings.findUnique({ where: { userId } });
    if (!settings) {
      return res.json([]);
    }
    
    const newBlocklist = settings.blocklist.filter(d => d !== domain);
    
    const prefs = (settings.preferences && typeof settings.preferences === 'object') ? settings.preferences : {};
    if (prefs.siteLimits) {
      delete prefs.siteLimits[domain];
    }
    
    const updatedSettings = await prisma.userSettings.update({
      where: { userId },
      data: {
        blocklist: newBlocklist,
        preferences: prefs
      }
    });
    
    res.json(updatedSettings.blocklist);
  } catch (error) {
    next(error);
  }
};
