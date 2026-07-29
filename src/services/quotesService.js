import { Storage } from '../storage/index.js';
import { quotesApi } from '../api/quotes.js';

export const quotesService = {
  getQuotes: async () => {
    try {
      const list = await quotesApi.getQuotes();
      const { settings } = await Storage.get('settings');
      await Storage.set({ settings: { ...settings, customQuotes: list } });
      return list;
    } catch (e) {
      console.error('Failed to get quotes', e);
      return [];
    }
  },
  updateQuotes: async (newQuotes) => {
    try {
      const list = await quotesApi.updateQuotes(newQuotes);
      const { settings } = await Storage.get('settings');
      await Storage.set({ settings: { ...settings, customQuotes: list } });
      return list;
    } catch (e) {
      console.error('Failed to update quotes', e);
      return [];
    }
  },
  getRandomQuote: async () => {
    const { settings } = await Storage.get('settings');
    const quotes = settings?.customQuotes || [];
    if (quotes.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * quotes.length);
    return quotes[randomIndex];
  }
};
