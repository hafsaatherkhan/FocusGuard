import { Storage } from '../storage/index.js';

// Sync token and user from web app to extension automatically
setInterval(async () => {
  const tokenStr = localStorage.getItem('fg_token');
  const userStr = localStorage.getItem('fg_user');
  
  if (tokenStr && userStr) {
    try {
      const token = JSON.parse(tokenStr);
      const user = JSON.parse(userStr);
      
      const extData = await Storage.get(['token', 'user', 'usageToday']);
      
      // If token changed (e.g. user logged in on webapp), sync it to extension
      if (token !== extData.token || user?.id !== extData.user?.id) {
        await Storage.set({ token, user });
        // Tell background script to pull latest settings
        chrome.runtime.sendMessage({ action: 'PULL_SETTINGS' }).catch(() => {});
      }
      
      // Sync usageToday from extension to webapp so the dashboard can show real-time stats
      if (extData.usageToday) {
        localStorage.setItem('fg_usageToday', JSON.stringify(extData.usageToday));
      }
    } catch (e) {
      // Ignore parse errors
    }
  } else {
    // If logged out on web app, log out of extension
    const extData = await Storage.get(['token']);
    if (extData.token) {
      await Storage.set({ token: null, user: null, blocklist: [], session: null });
    }
  }
}, 2000);
