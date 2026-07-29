const DEFAULT_STORAGE = {
  settings: {
    focusDuration: 25 * 60,
    breakDuration: 5 * 60,
    strictMode: true,
  },
  session: {
    isActive: false,
    startTime: null,
    endTime: null,
    type: 'focus',
    remainingTime: 0,
  },
  blocklist: [
    'facebook.com',
    'twitter.com',
    'x.com',
    'instagram.com',
    'reddit.com',
    'youtube.com'
  ],
  stats: {
    totalFocusTime: 0,
    blocksPrevented: 0,
    todaySessions: 0,
    lastActiveDate: new Date().toISOString().split('T')[0]
  },
  quotes: [
    "Focus on being productive instead of busy.",
    "Until we can manage time, we can manage nothing else.",
    "The successful warrior is the average man, with laser-like focus.",
    "Concentrate all your thoughts upon the work in hand. The sun's rays do not burn until brought to a focus."
  ]
};

// For in-memory event system (web context)
let listeners = [];

const LS_PREFIX = 'fg_';

function lsGet(key) {
  try {
    const raw = localStorage.getItem(`${LS_PREFIX}${key}`);
    return raw !== null ? JSON.parse(raw) : undefined;
  } catch { return undefined; }
}

function lsSet(key, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(`${LS_PREFIX}${key}`);
    } else {
      localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(value));
    }
  } catch (e) { console.error('Storage write failed', e); }
}

export const Storage = {
  async get(keys) {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise((resolve) => {
        chrome.storage.local.get(keys, (result) => resolve(result));
      });
    } else {
      // Web context: read from localStorage with DEFAULT_STORAGE fallback
      const result = {};
      const keysArr = Array.isArray(keys) ? keys : (keys ? [keys] : Object.keys(DEFAULT_STORAGE));
      keysArr.forEach(k => {
        const stored = lsGet(k);
        result[k] = stored !== undefined ? stored : DEFAULT_STORAGE[k];
      });
      return result;
    }
  },

  async set(data) {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise((resolve) => {
        chrome.storage.local.set(data, () => resolve());
      });
    } else {
      // Web context: write to localStorage and fire change listeners
      const changes = {};
      for (const [key, value] of Object.entries(data)) {
        const oldValue = lsGet(key);
        changes[key] = { oldValue, newValue: value };
        lsSet(key, value);
      }
      listeners.forEach(cb => cb(changes));
    }
  },

  async initialize() {
    const data = await this.get(Object.keys(DEFAULT_STORAGE));
    const toSet = {};
    for (const key of Object.keys(DEFAULT_STORAGE)) {
      if (data[key] === undefined) {
        toSet[key] = DEFAULT_STORAGE[key];
      }
    }
    if (Object.keys(toSet).length > 0) {
      await this.set(toSet);
    }
  },

  onChange(callback) {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'local') {
          callback(changes);
        }
      });
    } else {
      listeners.push(callback);
    }
  }
};
