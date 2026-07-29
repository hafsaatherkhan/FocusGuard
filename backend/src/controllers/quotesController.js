const prisma = require('../prisma');

exports.getQuotes = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const settings = await prisma.userSettings.findUnique({ where: { userId } });
    
    if (!settings || !settings.quotes) {
      return res.json([]);
    }
    
    const parsedQuotes = settings.quotes.map(q => {
      try {
        return JSON.parse(q);
      } catch(e) {
        return { id: Math.random().toString(36).substr(2, 9), text: q, author: 'Unknown', favorite: false };
      }
    });
    
    res.json(parsedQuotes);
  } catch (error) {
    next(error);
  }
};

exports.updateQuotes = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { quotes } = req.body;
    
    if (!Array.isArray(quotes)) {
      return res.status(400).json({ message: 'Quotes must be an array' });
    }
    
    const stringifiedQuotes = quotes.map(q => JSON.stringify(q));
    
    const settings = await prisma.userSettings.findUnique({ where: { userId } });
    if (!settings) {
      await prisma.userSettings.create({
        data: {
          userId,
          blocklist: [],
          quotes: stringifiedQuotes,
          preferences: {}
        }
      });
      return res.json(quotes);
    }
    
    await prisma.userSettings.update({
      where: { userId },
      data: {
        quotes: stringifiedQuotes
      }
    });
    
    res.json(quotes);
  } catch (error) {
    next(error);
  }
};
