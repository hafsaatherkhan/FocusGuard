import { Storage } from '../storage/index.js';

let isBlocked = false;

// Event Interception (Hardcore blocking)
const interceptEvent = (e) => {
  if (isBlocked) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }
};

const blockEvents = () => {
  document.body.style.overflow = 'hidden';
  document.body.style.height = '100vh';
  document.body.style.width = '100vw';
  document.body.style.position = 'fixed';
  document.body.style.pointerEvents = 'none';

  const eventsToBlock = ['keydown', 'keyup', 'keypress', 'wheel', 'scroll', 'click', 'mousedown', 'mouseup'];
  eventsToBlock.forEach(ev => {
    window.addEventListener(ev, interceptEvent, { capture: true, passive: false });
    document.addEventListener(ev, interceptEvent, { capture: true, passive: false });
  });
};

const unblockEvents = () => {
  document.body.style.overflow = '';
  document.body.style.height = '';
  document.body.style.width = '';
  document.body.style.position = '';
  document.body.style.pointerEvents = '';

  const eventsToBlock = ['keydown', 'keyup', 'keypress', 'wheel', 'scroll', 'click', 'mousedown', 'mouseup'];
  eventsToBlock.forEach(ev => {
    window.removeEventListener(ev, interceptEvent, { capture: true });
    document.removeEventListener(ev, interceptEvent, { capture: true });
  });
};

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

async function showBlockingOverlay(reason = 'focus') {
  if (document.getElementById('focus-guard-overlay')) return;
  
  isBlocked = true;
  blockEvents();

  const { settings, usageToday, session } = await Storage.get(['settings', 'usageToday', 'session']);
  const strictMode = settings?.strictMode ?? false;
  const currentHost = window.location.hostname.replace(/^www\./, '');
  const todayUsage = usageToday?.[currentHost] || 0;
  
  // Random Quote
  const customQuotes = settings?.customQuotes || [];
  let availableQuotes = customQuotes.filter(q => q.favorite);
  if (availableQuotes.length === 0) availableQuotes = customQuotes;

  let quoteText = "Your attention is your most valuable asset. Spend it on what truly matters.";
  let quoteAuthor = "Focus Guard";

  if (availableQuotes.length > 0) {
    const q = availableQuotes[Math.floor(Math.random() * availableQuotes.length)];
    quoteText = q.text;
    quoteAuthor = q.author || "Unknown";
  }

  const remainingProductive = session?.remainingTime || 0;

  const overlay = document.createElement('div');
  overlay.id = 'focus-guard-overlay';
  overlay.style.all = 'initial'; // Prevent host CSS
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.zIndex = '2147483647';
  overlay.style.pointerEvents = 'auto'; // allow clicking inside shadow dom
  
  const shadow = overlay.attachShadow({ mode: 'closed' });
  
  const container = document.createElement('div');
  container.innerHTML = `
    <style>
      :host {
        --color-primary: #2563EB;
        --color-text: #0F172A;
        --color-text-secondary: #64748B;
        --color-border: #E2E8F0;
        --color-surface: #FFFFFF;
        --color-accent: #22C55E;
        --radius-full: 9999px;
        --radius-lg: 16px;
        --font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      
      .block-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 2000;
        background-color: white;
        font-family: var(--font-family);
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .block-backdrop {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(248, 250, 252, 0.4);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
      }

      .block-card {
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.6);
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0,0,0,0.02);
        border-radius: 24px;
        padding: 3.5rem;
        max-width: 580px;
        width: 90%;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .block-icon {
        margin-bottom: 1.5rem;
        background: linear-gradient(135deg, rgba(37,99,235,0.1), rgba(37,99,235,0));
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(37,99,235,0.1);
      }

      .block-title {
        font-size: 3rem;
        font-weight: 800;
        letter-spacing: -1px;
        color: var(--color-text);
        margin-bottom: 0.5rem;
        margin-top: 0;
      }

      .block-subtitle {
        font-size: 1.25rem;
        color: var(--color-text-secondary);
        margin-bottom: 2.5rem;
      }

      .block-quote {
        font-size: 1.125rem;
        font-style: italic;
        font-weight: 500;
        color: var(--color-text);
        line-height: 1.6;
        padding: 2rem;
        background: linear-gradient(to right, rgba(241, 245, 249, 0.5), rgba(248, 250, 252, 0.8), rgba(241, 245, 249, 0.5));
        border-radius: 16px;
        margin-bottom: 2.5rem;
        width: 100%;
        box-sizing: border-box;
      }

      .block-stats {
        display: flex;
        width: 100%;
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: 16px;
        padding: 1.5rem;
        margin-bottom: 2.5rem;
        box-sizing: border-box;
      }

      .stat-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .stat-divider {
        width: 1px;
        background: var(--color-border);
        margin: 0 1rem;
      }

      .stat-label {
        font-size: 0.875rem;
        color: var(--color-text-secondary);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
      }
      
      .text-accent { color: var(--color-accent); }
      .text-primary { color: var(--color-primary); }

      .block-actions {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        width: 100%;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 12px 24px;
        border-radius: var(--radius-full);
        font-weight: 500;
        font-size: 1.125rem;
        transition: all 0.2s ease;
        gap: 8px;
        cursor: pointer;
        border: none;
      }

      .btn-primary {
        background-color: var(--color-primary);
        color: white;
        box-shadow: 0 4px 14px 0 rgba(37, 99, 235, 0.39);
      }

      .btn-primary:hover {
        background-color: #1D4ED8;
        transform: translateY(-2px);
      }

      .btn-secondary {
        background: transparent;
        border-color: transparent;
        color: var(--color-text-secondary);
      }

      .btn-secondary:hover {
        background: #f1f5f9;
        color: var(--color-text);
      }
    </style>
    
    <div class="block-overlay">
      <div class="block-backdrop">
        <div class="block-card">
          <div class="block-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          
          <h1 class="block-title">${reason === 'limit' ? "Daily Limit Reached." : "Focus Mode Active."}</h1>
          <p class="block-subtitle">
            ${reason === 'limit' 
              ? `You've reached your daily limit for <strong>${currentHost}</strong>.`
              : `You are in a focus session. <strong>${currentHost}</strong> is blocked.`}
          </p>

          <div class="block-quote">
            "${quoteText}"
            <div style="font-size: 0.875rem; color: var(--color-text-secondary); margin-top: 8px;">— ${quoteAuthor}</div>
          </div>

          <div class="block-stats">
            <div class="stat-item">
              <span class="stat-label">Today's Usage</span>
              <span class="stat-value text-accent">${formatTime(todayUsage)}</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-label">Remaining Focus</span>
              <span class="stat-value text-primary">${formatTime(remainingProductive)}</span>
            </div>
          </div>

          <div class="block-actions">
            <button class="btn btn-primary" id="return-btn">
              Return to Work
            </button>
            ${!strictMode ? `
            <button class="btn btn-secondary" id="bypass-btn">
              Allow 5 More Minutes
            </button>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
  
  shadow.appendChild(container);
  document.documentElement.appendChild(overlay);
  
  // Handlers
  shadow.getElementById('return-btn').addEventListener('click', () => {
    // Attempt to go back
    window.history.back();
    setTimeout(() => {
      chrome.runtime.sendMessage({ action: 'CLOSE_CURRENT_TAB' });
    }, 100);
  });

  if (!strictMode) {
    shadow.getElementById('bypass-btn')?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ action: 'BYPASS_DOMAIN', domain: currentHost, minutes: 5 });
      overlay.remove();
      unblockEvents();
      isBlocked = false;
    });
  }
}

async function checkAndBlock() {
  if (isBlocked) return;
  const { session, blocklist, settings, bypasses, usageToday } = await Storage.get(['session', 'blocklist', 'settings', 'bypasses', 'usageToday']);
  
  const currentHost = window.location.hostname.replace(/^www\./, '');
  const onBlocklist = blocklist && blocklist.some(domain => currentHost.includes(domain));
  if (!onBlocklist) return;

  const isFocusing = session && session.isActive && session.type === 'focus' && !session.isPaused;
  const siteLimit = settings?.siteLimits?.[currentHost]; // in minutes
  const todayUsage = usageToday?.[currentHost] || 0;
  
  let shouldBlock = false;
  let reason = 'focus';
  
  if (siteLimit && todayUsage >= siteLimit * 60) {
    shouldBlock = true;
    reason = 'limit';
  } else if (isFocusing) {
    shouldBlock = true;
    reason = 'focus';
  }
  
  if (shouldBlock) {
    // Check bypasses
    const bypassUntil = bypasses?.[currentHost];
    if (bypassUntil && Date.now() < bypassUntil) {
      return; // currently bypassed
    }
    showBlockingOverlay(reason);
  }
}

// Initial check
checkAndBlock();

Storage.onChange((changes) => {
  if (changes.session || changes.blocklist || changes.bypasses) {
    checkAndBlock();
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'LIMIT_REACHED') {
    showBlockingOverlay();
    sendResponse({ success: true });
  }
});
