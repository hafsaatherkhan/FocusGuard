import{t as e}from"./storage-HjwhjQV-.js";var t=!1,n=e=>{t&&(e.preventDefault(),e.stopPropagation(),e.stopImmediatePropagation())},r=()=>{document.body.style.overflow=`hidden`,document.body.style.height=`100vh`,document.body.style.width=`100vw`,document.body.style.position=`fixed`,document.body.style.pointerEvents=`none`,[`keydown`,`keyup`,`keypress`,`wheel`,`scroll`,`click`,`mousedown`,`mouseup`].forEach(e=>{window.addEventListener(e,n,{capture:!0,passive:!1}),document.addEventListener(e,n,{capture:!0,passive:!1})})},i=()=>{document.body.style.overflow=``,document.body.style.height=``,document.body.style.width=``,document.body.style.position=``,document.body.style.pointerEvents=``,[`keydown`,`keyup`,`keypress`,`wheel`,`scroll`,`click`,`mousedown`,`mouseup`].forEach(e=>{window.removeEventListener(e,n,{capture:!0}),document.removeEventListener(e,n,{capture:!0})})},a=e=>{let t=Math.floor(e/3600),n=Math.floor(e%3600/60);return t>0?`${t}h ${n}m`:`${n}m`};async function o(n=`focus`){if(document.getElementById(`focus-guard-overlay`))return;t=!0,r();let{settings:o,usageToday:s,session:c}=await e.get([`settings`,`usageToday`,`session`]),l=o?.strictMode??!1,u=window.location.hostname.replace(/^www\./,``),d=s?.[u]||0,f=o?.customQuotes||[],p=f.filter(e=>e.favorite);p.length===0&&(p=f);let m=`Your attention is your most valuable asset. Spend it on what truly matters.`,h=`Focus Guard`;if(p.length>0){let e=p[Math.floor(Math.random()*p.length)];m=e.text,h=e.author||`Unknown`}let g=c?.remainingTime||0,_=document.createElement(`div`);_.id=`focus-guard-overlay`,_.style.all=`initial`,_.style.position=`fixed`,_.style.top=`0`,_.style.left=`0`,_.style.width=`100vw`,_.style.height=`100vh`,_.style.zIndex=`2147483647`,_.style.pointerEvents=`auto`;let v=_.attachShadow({mode:`closed`}),y=document.createElement(`div`);y.innerHTML=`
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
          
          <h1 class="block-title">${n===`limit`?`Daily Limit Reached.`:`Focus Mode Active.`}</h1>
          <p class="block-subtitle">
            ${n===`limit`?`You've reached your daily limit for <strong>${u}</strong>.`:`You are in a focus session. <strong>${u}</strong> is blocked.`}
          </p>

          <div class="block-quote">
            "${m}"
            <div style="font-size: 0.875rem; color: var(--color-text-secondary); margin-top: 8px;">— ${h}</div>
          </div>

          <div class="block-stats">
            <div class="stat-item">
              <span class="stat-label">Today's Usage</span>
              <span class="stat-value text-accent">${a(d)}</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-label">Remaining Focus</span>
              <span class="stat-value text-primary">${a(g)}</span>
            </div>
          </div>

          <div class="block-actions">
            <button class="btn btn-primary" id="return-btn">
              Return to Work
            </button>
            ${l?``:`
            <button class="btn btn-secondary" id="bypass-btn">
              Allow 5 More Minutes
            </button>
            `}
          </div>
        </div>
      </div>
    </div>
  `,v.appendChild(y),document.documentElement.appendChild(_),v.getElementById(`return-btn`).addEventListener(`click`,()=>{window.history.back(),setTimeout(()=>{chrome.runtime.sendMessage({action:`CLOSE_CURRENT_TAB`})},100)}),l||v.getElementById(`bypass-btn`)?.addEventListener(`click`,()=>{chrome.runtime.sendMessage({action:`BYPASS_DOMAIN`,domain:u,minutes:5}),_.remove(),i(),t=!1})}async function s(){if(t)return;let{session:n,blocklist:r,settings:i,bypasses:a,usageToday:s}=await e.get([`session`,`blocklist`,`settings`,`bypasses`,`usageToday`]),c=window.location.hostname.replace(/^www\./,``);if(!(r&&r.some(e=>c.includes(e))))return;let l=n&&n.isActive&&n.type===`focus`&&!n.isPaused,u=i?.siteLimits?.[c],d=s?.[c]||0,f=!1,p=`focus`;if(u&&d>=u*60?(f=!0,p=`limit`):l&&(f=!0,p=`focus`),f){let e=a?.[c];if(e&&Date.now()<e)return;o(p)}}s(),e.onChange(e=>{(e.session||e.blocklist||e.bypasses)&&s()}),chrome.runtime.onMessage.addListener((e,t,n)=>{e.action===`LIMIT_REACHED`&&(o(),n({success:!0}))});