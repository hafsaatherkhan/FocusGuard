import React, { useState, useEffect } from 'react';
import { Settings, Bell, Palette, Shield, Database, DownloadCloud, UploadCloud, RefreshCw } from 'lucide-react';
import './SettingsPage.css';
import { Storage } from '../storage/index.js';
import { settingsService } from '../services/settingsService.js';

const navItems = [
  { id: 'general', label: 'General', icon: <Settings size={18} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
  { id: 'theme', label: 'Theme', icon: <Palette size={18} /> },
  { id: 'privacy', label: 'Data & Privacy', icon: <Shield size={18} /> },
  { id: 'backup', label: 'Backup', icon: <Database size={18} /> },
];

export default function SettingsPage({ onClose }) {
  const [activeTab, setActiveTab] = useState('general');
  const [settingsData, setSettingsData] = useState({
    strictMode: true,
    darkMode: false,
    dailyReminder: true,
    syncSettings: true,
    timeWarning: true
  });

  useEffect(() => {
    const loadState = async () => {
      const prefs = await settingsService.getSettings();
      if (prefs) setSettingsData(prev => ({ ...prev, ...prefs }));
    };
    loadState();
  }, []);

  const handleSettingsToggle = async (key) => {
    const newSettings = { ...settingsData, [key]: !settingsData[key] };
    setSettingsData(newSettings);
    await settingsService.updateSettings(newSettings);
  };

  const handleResetData = async () => {
    if (window.confirm("Are you sure you want to reset today's usage data?")) {
      await Storage.set({
        stats: {
          totalFocusTime: 0,
          blocksPrevented: 0,
          todaySessions: 0,
          lastActiveDate: new Date().toISOString().split('T')[0]
        }
      });
      alert("Data reset successfully.");
    }
  };

  const handleExport = async () => {
    const data = await Storage.get(null);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'focus-guard-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="settings-layout animate-fade-in">
      <div className="settings-container glass">
        
        <header className="settings-header">
          <div>
            <h1>Settings</h1>
            <p>Manage your Focus Guard preferences.</p>
          </div>
          <button onClick={onClose} className="btn btn-secondary close-btn">Close Preview</button>
        </header>

        <div className="settings-content">
          {/* Sidebar Navigation */}
          <aside className="settings-sidebar">
            <nav className="settings-nav">
              {navItems.map(item => (
                <button 
                  key={item.id}
                  className={`settings-nav-item ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="settings-main">
            {/* General Settings */}
            <section className={`settings-section ${activeTab === 'general' || activeTab === 'theme' ? 'active' : 'hidden'}`}>
              <h2 className="section-title">Appearance & Behavior</h2>
              
              <div className="setting-card">
                <div className="setting-info">
                  <h3>Dark Mode</h3>
                  <p>Switch between light and dark themes.</p>
                </div>
                <div className={`modern-switch ${settingsData.darkMode ? 'active' : ''}`} onClick={() => handleSettingsToggle('darkMode')}>
                  <div className="switch-knob"></div>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-info">
                  <h3>Strict Mode</h3>
                  <p>Prevent bypassing the block screen when active.</p>
                </div>
                <div className={`modern-switch ${settingsData.strictMode ? 'active' : ''}`} onClick={() => handleSettingsToggle('strictMode')}>
                  <div className="switch-knob"></div>
                </div>
              </div>
            </section>

            {/* Notifications Settings */}
            <section className={`settings-section ${activeTab === 'general' || activeTab === 'notifications' ? 'active' : 'hidden'}`}>
              <h2 className="section-title">Notifications</h2>
              
              <div className="setting-card">
                <div className="setting-info">
                  <h3>Daily Reminder</h3>
                  <p>Get a morning notification to set your focus goals.</p>
                </div>
                <div className={`modern-switch ${settingsData.dailyReminder ? 'active' : ''}`} onClick={() => handleSettingsToggle('dailyReminder')}>
                  <div className="switch-knob"></div>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-info">
                  <h3>Time Warning</h3>
                  <p>Notify me 5 minutes before a limit is reached.</p>
                </div>
                <div className={`modern-switch ${settingsData.timeWarning ? 'active' : ''}`} onClick={() => handleSettingsToggle('timeWarning')}>
                  <div className="switch-knob"></div>
                </div>
              </div>
            </section>

            {/* Privacy & Sync */}
            <section className={`settings-section ${activeTab === 'general' || activeTab === 'privacy' || activeTab === 'backup' ? 'active' : 'hidden'}`}>
              <h2 className="section-title">Data & Sync</h2>
              
              <div className="setting-card">
                <div className="setting-info">
                  <h3>Sync Settings</h3>
                  <p>Keep your limits and quotes synced across browsers.</p>
                </div>
                <div className={`modern-switch ${settingsData.syncSettings ? 'active' : ''}`} onClick={() => handleSettingsToggle('syncSettings')}>
                  <div className="switch-knob"></div>
                </div>
              </div>

              <div className="setting-card danger-zone">
                <div className="setting-info">
                  <h3>Reset Usage</h3>
                  <p>Clear all today's screen time data. This cannot be undone.</p>
                </div>
                <button className="btn btn-danger" onClick={handleResetData}>
                  <RefreshCw size={16} /> Reset Data
                </button>
              </div>
              
              <div className="setting-card">
                <div className="setting-info">
                  <h3>Export Backup</h3>
                  <p>Download your settings as a JSON file.</p>
                </div>
                <button className="btn btn-secondary" onClick={handleExport}>
                  <DownloadCloud size={16} /> Export
                </button>
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
}
