import { Storage } from '../storage/index.js';
import { settingsApi } from '../api/settings.js';

export const settingsService = {
  getSettings: async () => {
    try {
      const data = await settingsApi.getSettings();
      const preferences = data.preferences || {};
      await Storage.set({ settings: preferences });
      return preferences;
    } catch (e) {
      console.error('Failed to get settings', e);
      return null;
    }
  },
  updateSettings: async (newSettings) => {
    try {
      const data = await settingsApi.updateSettings({ preferences: newSettings });
      const preferences = data.preferences || {};
      await Storage.set({ settings: preferences });
      return preferences;
    } catch (e) {
      console.error('Failed to update settings', e);
      return null;
    }
  }
};
