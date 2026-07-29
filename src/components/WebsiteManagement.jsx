import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import './WebsiteManagement.css';
import { Storage } from '../storage/index.js';
import { blocklistService } from '../services/blocklistService.js';
import { settingsApi } from '../api/settings.js';

export default function WebsiteManagement({ onClose }) {
  const [blocklist, setBlocklist] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [siteLimits, setSiteLimits] = useState({});
  const [usageToday, setUsageToday] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [newLimit, setNewLimit] = useState('');

  useEffect(() => {
    Promise.all([
      blocklistService.getBlocklist(),
      settingsApi.getSettings()
    ]).then(([list, settings]) => {
      setBlocklist(list);
      if (settings?.preferences?.siteLimits) {
        setSiteLimits(settings.preferences.siteLimits);
      }
    });
    
    // Poll usageToday from localStorage every 2 seconds
    const interval = setInterval(() => {
      const usageStr = localStorage.getItem('fg_usageToday');
      if (usageStr) {
        try { setUsageToday(JSON.parse(usageStr)); } catch(e) {}
      }
    }, 2000);

    Storage.onChange((changes) => {
      if (changes.blocklist) setBlocklist(changes.blocklist.newValue);
    });
    
    return () => clearInterval(interval);
  }, []);

  const handleAddWebsite = async (e) => {
    e.preventDefault();
    if (newDomain && newDomain.trim()) {
      const limit = newLimit ? parseInt(newLimit, 10) : null;
      const domainStr = newDomain.trim().toLowerCase();
      await blocklistService.addDomain(domainStr, limit);
      
      if (limit != null) {
        setSiteLimits(prev => ({ ...prev, [domainStr]: limit }));
      }
      setNewDomain('');
      setNewLimit('');
      setShowAddForm(false);
    }
  };

  const handleDelete = async (site) => {
    if (window.confirm(`Remove ${site} from blocklist?`)) {
      await blocklistService.removeDomain(site);
      setSiteLimits(prev => {
        const next = { ...prev };
        delete next[site];
        return next;
      });
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0m';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const filteredSites = blocklist.filter(site => site.includes(searchQuery.toLowerCase()));
  return (
    <div className="management-layout animate-fade-in">
      <div className="management-container">
        <header className="management-header">
          <div>
            <h1>Manage Websites</h1>
            <p>Control your focus limits for distracting websites.</p>
          </div>
          <button onClick={onClose} className="btn btn-secondary close-btn">Close Preview</button>
        </header>

        <div className="management-content glass">
          {/* Top Actions */}
          <div className="table-toolbar">
            <div className="search-bar">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search websites..." 
                className="search-input" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn btn-primary add-btn" onClick={() => setShowAddForm(true)}>
              <Plus size={18} /> Add Website
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddWebsite} className="add-site-form" style={{ padding: '16px', background: 'rgba(0,0,0,0.02)', border: '1px solid var(--color-border)', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <input 
                type="text" 
                placeholder="Domain (e.g. youtube.com)" 
                value={newDomain}
                onChange={e => setNewDomain(e.target.value)}
                required
                style={{ flex: '1 1 200px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', outline: 'none' }}
              />
              <input 
                type="number" 
                placeholder="Daily Limit (minutes) - optional" 
                value={newLimit}
                onChange={e => setNewLimit(e.target.value)}
                min="1"
                style={{ flex: '1 1 200px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', outline: 'none' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Save</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'transparent', cursor: 'pointer' }}>Cancel</button>
              </div>
            </form>
          )}

          {/* Table */}
          <div className="table-container">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Website</th>
                  <th>Daily Limit</th>
                  <th>Today's Usage</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSites.map((site, index) => (
                  <tr key={index}>
                    <td>
                      <div className="cell-website">
                        <span className="site-icon-wrapper"><ShieldAlert size={16} /></span>
                        <span className="site-name-text">{site}</span>
                      </div>
                    </td>
                    <td><span className="cell-limit">{siteLimits[site] ? `${siteLimits[site]}m` : 'No Limit'}</span></td>
                    <td>
                      <div className="cell-usage">
                        <div className="usage-track">
                          <div 
                            className={`usage-fill`}
                            style={{ width: `${siteLimits[site] ? Math.min(100, ((usageToday[site] || 0) / (siteLimits[site] * 60)) * 100) : 0}%`, background: siteLimits[site] && ((usageToday[site] || 0) >= siteLimits[site] * 60) ? '#ef4444' : 'var(--color-primary)' }}
                          ></div>
                        </div>
                        <span style={{ color: siteLimits[site] && ((usageToday[site] || 0) >= siteLimits[site] * 60) ? '#ef4444' : 'inherit' }}>{formatTime(usageToday[site] || 0)}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge status-active`}>
                        Active
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="cell-actions">
                        <button className="action-icon-btn delete-btn" title="Delete" onClick={() => handleDelete(site)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
