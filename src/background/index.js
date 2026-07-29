import { Storage } from '../storage/index.js';
import SyncService from '../services/syncService.js';
import { dashboardApi } from '../api/dashboard.js';

// --- INITIALIZATION ---
chrome.runtime.onInstalled.addListener(() => {
  Storage.initialize();
  setupDailyReset();
  chrome.idle.setDetectionInterval(60); // 60 seconds of inactivity = idle
  SyncService.pullSettings();
});

chrome.runtime.onStartup.addListener(() => {
  setupDailyReset();
  SyncService.pullSettings();
});

// --- DAILY RESET ---
function setupDailyReset() {
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const delayInMinutes = (nextMidnight.getTime() - now.getTime()) / 60000;
  
  chrome.alarms.create('DAILY_RESET', {
    delayInMinutes: delayInMinutes,
    periodInMinutes: 24 * 60
  });
}

// --- STATE MANAGEMENT ---
let activeTabId = null;
let activeDomain = null;
let tabStartTime = Date.now();
let isIdle = false;

// --- TAB TRACKING & ACTIVE TAB MONITORING ---
function extractDomain(url) {
  try {
    const { hostname } = new URL(url);
    return hostname.replace(/^www\./, '');
  } catch (e) {
    return null;
  }
}

async function updateTimeForCurrentTab() {
  if (isIdle || !activeDomain) return;

  const now = Date.now();
  const timeSpent = Math.floor((now - tabStartTime) / 1000);
  tabStartTime = now;

  if (timeSpent <= 0) return;

  const data = await Storage.get(['usageToday', 'blocklist', 'session']);
  const usage = data.usageToday || {};
  usage[activeDomain] = (usage[activeDomain] || 0) + timeSpent;
  await Storage.set({ usageToday: usage });

  const isFocusing = data.session && data.session.isActive && data.session.type === 'focus' && !data.session.isPaused;
  const isBlockedDomain = data.blocklist && data.blocklist.some(b => activeDomain.includes(b));
  
  let shouldBlock = false;
  
  if (isBlockedDomain && isFocusing) {
    shouldBlock = true;
  }
  
  // Check custom daily limit
  const { settings } = await Storage.get('settings');
  const siteLimit = settings?.siteLimits?.[activeDomain]; // in minutes
  if (siteLimit && usage[activeDomain] >= siteLimit * 60) {
    shouldBlock = true;
  }
  
  if (shouldBlock && activeTabId) {
    chrome.tabs.sendMessage(activeTabId, { action: 'LIMIT_REACHED' }).catch(() => {});
  }
}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await updateTimeForCurrentTab();
  activeTabId = activeInfo.tabId;
  tabStartTime = Date.now();
  
  chrome.tabs.get(activeTabId, (tab) => {
    if (tab && tab.url) {
      activeDomain = extractDomain(tab.url);
    } else {
      activeDomain = null;
    }
  });
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (activeTabId === tabId && changeInfo.url) {
    await updateTimeForCurrentTab();
    activeDomain = extractDomain(changeInfo.url);
    tabStartTime = Date.now();
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    await updateTimeForCurrentTab();
    isIdle = true;
  } else {
    isIdle = false;
    tabStartTime = Date.now();
  }
});

chrome.idle.onStateChanged.addListener(async (newState) => {
  if (newState === 'active') {
    isIdle = false;
    tabStartTime = Date.now();
  } else {
    await updateTimeForCurrentTab();
    isIdle = true;
  }
});

// Create interval to periodically save active tab time (every 10s)
setInterval(() => {
  updateTimeForCurrentTab();
}, 10000);


// --- TIMER ENGINE ---
const ALARM_NAME = 'focus_timer_tick';

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    await finishSession();
  } else if (alarm.name === 'DAILY_RESET') {
    await handleDailyReset();
  }
});

async function finishSession() {
  const { session, stats, user } = await Storage.get(['session', 'stats', 'user']);
  if (!session || !session.isActive) return;

  session.isActive = false;
  session.remainingTime = 0;
  session.isPaused = false;
  
  if (session.type === 'focus') {
    const durationSeconds = Math.floor((session.endTime - session.startTime) / 1000);
    stats.totalFocusTime = (stats.totalFocusTime || 0) + durationSeconds;
    
    const today = new Date().toISOString().split('T')[0];
    if (stats.lastActiveDate !== today) {
      stats.todaySessions = 1;
      stats.lastActiveDate = today;
    } else {
      stats.todaySessions = (stats.todaySessions || 0) + 1;
    }
    
    await Storage.set({ stats });

    // Sync to backend if logged in
    if (user && user.id) {
      try {
        await dashboardApi.syncSession(durationSeconds, 100);
      } catch (e) {
        console.error("Failed to sync session", e);
      }
    }
  }
  
  await Storage.set({ session });
  chrome.alarms.clear(ALARM_NAME);
  
  chrome.notifications.create({
    type: 'basic',
    iconUrl: '../assets/icon-128.png',
    title: 'Focus Guard',
    message: session.type === 'focus' ? 'Focus session complete! Time for a break.' : 'Break is over! Ready to focus?',
  });
}

async function startSession(type) {
  const { settings } = await Storage.get(['settings']);
  const durationSeconds = type === 'focus' ? (settings?.focusDuration || 1500) : (settings?.breakDuration || 300);
  
  const now = Date.now();
  const endTime = now + (durationSeconds * 1000);
  
  const session = {
    isActive: true,
    isPaused: false,
    startTime: now,
    endTime: endTime,
    type: type,
    remainingTime: durationSeconds
  };
  
  await Storage.set({ session });
  chrome.alarms.create(ALARM_NAME, { when: endTime });
}

async function stopSession() {
  const { session } = await Storage.get(['session']);
  if (session) {
    session.isActive = false;
    session.remainingTime = 0;
    session.isPaused = false;
    await Storage.set({ session });
  }
  chrome.alarms.clear(ALARM_NAME);
}

async function pauseSession() {
  const { session } = await Storage.get(['session']);
  if (!session || !session.isActive || session.isPaused) return;

  const now = Date.now();
  session.remainingTime = Math.max(0, Math.floor((session.endTime - now) / 1000));
  session.isPaused = true;
  
  await Storage.set({ session });
  chrome.alarms.clear(ALARM_NAME);
}

async function resumeSession() {
  const { session } = await Storage.get(['session']);
  if (!session || !session.isActive || !session.isPaused) return;

  const now = Date.now();
  session.endTime = now + (session.remainingTime * 1000);
  session.isPaused = false;
  
  await Storage.set({ session });
  chrome.alarms.create(ALARM_NAME, { when: session.endTime });
}

async function handleDailyReset() {
  // Clear daily usage
  const { usageToday, user, token } = await Storage.get(['usageToday', 'user', 'token']);
  
  // Optional: Sync usage to backend before wiping
  if (user && token && usageToday) {
    try {
      for (const [domain, timeSpent] of Object.entries(usageToday)) {
        await dashboardApi.syncUsage(domain, timeSpent);
      }
    } catch (e) {
      console.error('Failed to sync usage', e);
    }
  }

  await Storage.set({ usageToday: {} });
}

Storage.onChange((changes) => {
  if (changes.session || changes.blocklist || changes.bypasses) {
    // Other logic if needed in background, though mostly handled by content script
  }
  
  if (changes.blocklist || changes.quotes || changes.settings) {
    SyncService.pushSettings();
  }
});

// --- RUNTIME MESSAGING ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'START_SESSION') {
    startSession(message.type).then(() => sendResponse({ success: true }));
    return true;
  }
  if (message.action === 'STOP_SESSION') {
    stopSession().then(() => sendResponse({ success: true }));
    return true;
  }
  if (message.action === 'PAUSE_SESSION') {
    pauseSession().then(() => sendResponse({ success: true }));
    return true;
  }
  if (message.action === 'RESUME_SESSION') {
    resumeSession().then(() => sendResponse({ success: true }));
    return true;
  }
  if (message.action === 'GET_SESSION_STATE') {
    Storage.get(['session']).then(data => sendResponse(data.session));
    return true;
  }
  if (message.action === 'PULL_SETTINGS') {
    SyncService.pullSettings().then(() => sendResponse({ success: true }));
    return true;
  }
  if (message.action === 'CLOSE_CURRENT_TAB') {
    chrome.tabs.remove(sender.tab.id).catch(() => {});
    return true;
  }
  if (message.action === 'BYPASS_DOMAIN') {
    Storage.get(['bypasses']).then(data => {
      const bypasses = data.bypasses || {};
      bypasses[message.domain] = Date.now() + (message.minutes * 60000);
      Storage.set({ bypasses }).then(() => sendResponse({ success: true }));
    });
    return true;
  }
});
