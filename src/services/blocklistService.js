import { Storage } from '../storage/index.js';
import { blocklistApi } from '../api/blocklist.js';

export const blocklistService = {
  getBlocklist: async () => {
    try {
      const list = await blocklistApi.getBlocklist();
      await Storage.set({ blocklist: list });
      return list;
    } catch (e) {
      console.error('Failed to get blocklist', e);
      return [];
    }
  },
  addDomain: async (domain, limit) => {
    try {
      const list = await blocklistApi.addDomain(domain, limit);
      await Storage.set({ blocklist: list });
      return list;
    } catch (e) {
      console.error('Failed to add domain', e);
    }
  },
  removeDomain: async (domain) => {
    try {
      const list = await blocklistApi.removeDomain(domain);
      await Storage.set({ blocklist: list });
      return list;
    } catch (e) {
      console.error('Failed to remove domain', e);
    }
  },
  isDomainBlocked: async (url) => {
    const { blocklist } = await Storage.get('blocklist');
    if (!blocklist) return false;
    return blocklist.some(domain => url.includes(domain));
  }
};
