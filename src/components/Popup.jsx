import React, { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, BarChart2, MessageSquare, CheckCircle, Play, Square, Pause, LogIn, AlertCircle } from 'lucide-react';
import './Popup.css';
import { Storage } from '../storage/index.js';
import { authService } from '../services/authService.js';
import SyncService from '../services/syncService.js';

export default function Popup() {
  const [session, setSession] = useState(null);
  const [blocklist, setBlocklist] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  useEffect(() => {
    authService.checkSession().then(userData => {
      setIsAuthenticated(!!userData);
      setAuthLoading(false);
      if (userData) {
        SyncService.pullSettings();
      }
    });

    // Load initial state
    const loadState = async () => {
      const data = await Storage.get(['session', 'blocklist']);
      if (data.session) setSession(data.session);
      if (data.blocklist) setBlocklist(data.blocklist);
    };
    loadState();
    
    // Listen for changes
    Storage.onChange((changes) => {
      if (changes.session) setSession(changes.session.newValue);
      if (changes.blocklist) setBlocklist(changes.blocklist.newValue);
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await authService.login(loginForm);
      setIsAuthenticated(true);
    } catch (err) {
      setLoginError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleStart = async () => {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: 'START_SESSION', type: 'focus' });
    } else {
      alert("Extension engine not found! Install the actual Chrome extension to use the timer.");
    }
  };

  const handleStop = async (e) => {
    e.stopPropagation();
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: 'STOP_SESSION' });
    }
  };

  const handlePauseResume = async (e) => {
    e.stopPropagation();
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      if (session?.isPaused) {
        chrome.runtime.sendMessage({ action: 'RESUME_SESSION' });
      } else {
        chrome.runtime.sendMessage({ action: 'PAUSE_SESSION' });
      }
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (authLoading) {
    return (
      <div style={{ width: 400, height: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#0F172A', color: '#94A3B8', fontSize: 14 }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{ width: 400, height: 600, background: '#0F172A', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '32px', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <Shield size={48} color="#2563EB" style={{ marginBottom: 16 }} />
          <h2 style={{ color: 'white', margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.5px' }}>Focus Guard</h2>
          <p style={{ color: '#64748B', margin: 0, fontSize: '0.875rem' }}>Sign in to start tracking your focus sessions.</p>
        </div>
        <form onSubmit={handleLogin} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email"
            placeholder="Email address"
            value={loginForm.email}
            onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
            required
            style={{ padding: '12px 16px', borderRadius: 12, background: '#1E293B', border: '1px solid rgba(255,255,255,0.08)', color: 'white', fontSize: '0.875rem', outline: 'none' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={loginForm.password}
            onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
            required
            style={{ padding: '12px 16px', borderRadius: 12, background: '#1E293B', border: '1px solid rgba(255,255,255,0.08)', color: 'white', fontSize: '0.875rem', outline: 'none' }}
          />
          {loginError && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#ef4444', fontSize: '0.8rem' }}>
              <AlertCircle size={14} /> {loginError}
            </div>
          )}
          <button
            type="submit"
            disabled={loginLoading}
            style={{ marginTop: 4, padding: '12px', borderRadius: 12, background: loginLoading ? '#1D4ED8' : '#2563EB', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <LogIn size={16} />
            {loginLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={{ color: '#475569', fontSize: '0.75rem', marginTop: 20, textAlign: 'center' }}>
          Use the same account as the Focus Guard web app.
        </p>
      </div>
    );
  }

  return (
    <div className="popup-container">
      {/* Header */}
      <header className="popup-header">
        <div className="logo-area">
          <Shield size={24} className="text-primary" />
          <h2>Focus Guard</h2>
        </div>
        <div className="focus-score">
          <CheckCircle size={16} className="text-accent" />
          <span>Score: 92%</span>
        </div>
      </header>

      {/* Today's Usage / Timer */}
      <section className="usage-section">
        <div className="circular-progress" onClick={!session?.isActive ? handleStart : undefined} style={{ cursor: !session?.isActive ? 'pointer' : 'default' }}>
          <svg viewBox="0 0 100 100" className="progress-svg">
            <circle cx="50" cy="50" r="40" className="progress-bg"></circle>
            <circle 
              cx="50" 
              cy="50" 
              r="40" 
              className="progress-fill" 
              strokeDasharray="251.2" 
              strokeDashoffset={session?.isActive ? "0" : "75.36"}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            ></circle>
          </svg>
          <div className="progress-text">
            {session?.isActive ? (
              <>
                <h3>{formatTime(session.remainingTime)}</h3>
                <p>{session.isPaused ? 'Paused' : 'Focusing'}</p>
                <div style={{display: 'flex', gap: '8px', marginTop: '8px', justifyContent: 'center', position: 'relative', zIndex: 10}}>
                  <button onClick={handlePauseResume} style={{display: 'flex', padding: '6px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', cursor: 'pointer', zIndex: 10}}>
                    {session.isPaused ? <Play size={16}/> : <Pause size={16}/>}
                  </button>
                  <button onClick={handleStop} style={{display: 'flex', padding: '6px', background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '50%', color: '#ef4444', cursor: 'pointer', zIndex: 10}}>
                    <Square size={16}/>
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Start</h3>
                <p>Focus Session</p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Blocked Websites */}
      <section className="blocked-sites-section">
        <h4 className="section-title">Blocked Websites</h4>
        <div className="sites-list">
          {blocklist.slice(0, 4).map((site, index) => (
            <div key={index} className={`site-item ${session?.isActive ? 'site-blocked' : ''}`}>
              <div className="site-info">
                <span className="site-icon"><Shield size={18} /></span>
                <span className="site-name">{site}</span>
              </div>
              <div className="site-status">
                <div className={`toggle-switch active`} onClick={() => window.open('http://localhost:5173/websites')} title="Manage in Web App">
                  <div className="toggle-knob"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="actions-section">
        <button className="action-btn" onClick={() => window.open('http://localhost:5173/websites')}>
          <Plus size={16} /> Add Website
        </button>
        <button className="action-btn" onClick={() => window.open('http://localhost:5173/settings')}>
          <Edit2 size={16} /> Edit Limit
        </button>
        <button className="action-btn" onClick={() => window.open('http://localhost:5173/dashboard')}>
          <BarChart2 size={16} /> View Statistics
        </button>
      </section>

      {/* Bottom Quote */}
      <section className="quote-section">
        <p>"Starve your distractions, feed your focus."</p>
      </section>
    </div>
  );
}
