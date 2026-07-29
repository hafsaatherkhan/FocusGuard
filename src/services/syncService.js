import { Storage } from '../storage/index.js';
import { settingsApi } from '../api/settings.js';

class SyncService {
  static async pullSettings() {
    try {
      const { token } = await Storage.get('token');
      if (!token) return;

      const data = await settingsApi.getSettings();
      
      // Update local storage with backend data
      await Storage.set({
        blocklist: data.blocklist || [],
        settings: data.preferences || {
          strictMode: true,
          darkMode: false,
          dailyReminder: true,
          syncSettings: true,
          dailyLimit: 3600
        }
      });
      
    } catch (e) {
      console.error('SyncService.pullSettings error:', e);
    }
  }

  static async pushSettings() {
    try {
      const { token, blocklist, settings } = await Storage.get(['token', 'blocklist', 'settings']);
      if (!token) return;

      // Only push if syncSettings is enabled
      if (settings && settings.syncSettings === false) return;

      const payload = {
        blocklist: blocklist || [],
        preferences: settings || {}
      };

      await settingsApi.updateSettings(payload);
    } catch (e) {
      console.error('SyncService.pushSettings error:', e);
    }
  }
}

export default SyncService;
