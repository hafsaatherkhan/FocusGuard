import React, { useState, useEffect } from 'react';
import { LayoutDashboard, BarChart2, Shield, MessageSquare, Settings, ArrowUpRight, ArrowDownRight, Clock, ShieldAlert, Trophy, Bell, Flame } from 'lucide-react';
import './Dashboard.css';
import { dashboardApi } from '../api/dashboard.js';
import { Storage } from '../storage/index.js';
import { useNavigate } from 'react-router-dom';

const sidebarItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Dashboard', route: '/dashboard', active: true },
  { icon: <ShieldAlert size={18} />, label: 'Blocked Sites', route: '/websites' },
  { icon: <MessageSquare size={18} />, label: 'Quotes', route: '/quotes' },
  { icon: <Settings size={18} />, label: 'Settings', route: '/settings' },
];

export default function Dashboard({ onClose, embedded }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [metrics, setMetrics] = useState({
    totalFocusTime: 0,
    todayFocusTime: 0,
    monthlyFocusTime: 0,
    averageFocusTime: 0,
    longestSession: 0,
    blocksPrevented: 0,
    todaySessions: 0,
    currentStreak: 0,
    focusScore: 0
  });
  const [usage, setUsage] = useState([]);
  const [weeklyAnalytics, setWeeklyAnalytics] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Storage.get('user').then(data => {
      if (data.user) setUser(data.user);
    });

    const loadDashboardData = async () => {
      try {
        const [metricsData, usageData, weeklyData, achievementsData, notificationsData] = await Promise.all([
          dashboardApi.getMetrics(),
          dashboardApi.getUsage(),
          dashboardApi.getWeeklyAnalytics(),
          dashboardApi.getAchievements(),
          dashboardApi.getNotifications()
        ]);
        
        setMetrics(metricsData);
        setUsage(usageData);
        setWeeklyAnalytics(weeklyData);
        setAchievements(achievementsData);
        setNotifications(notificationsData);
      } catch (e) {
        console.error("Failed to fetch dashboard data:", e);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const formatHours = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const calculateSvgPath = (dataKey) => {
    if (weeklyAnalytics.length === 0) return "M0,40 L100,40 Z";
    
    // Find max value across both duration and distraction to keep scale consistent
    const maxVal = Math.max(
      ...weeklyAnalytics.map(d => Math.max(d.duration, d.distraction)), 
      1
    );
    
    const points = weeklyAnalytics.map((data, idx) => {
      const x = (idx / (weeklyAnalytics.length - 1)) * 100;
      const y = 40 - ((data[dataKey] / maxVal) * 35); // scale between 5 and 40
      return `${x},${y}`;
    });

    const path = `M0,${points[0].split(',')[1]} ${points.map((p, i) => i === 0 ? '' : `L${p}`).join(' ')}`;
    return path;
  };

  if (loading) {
    return <div className="dashboard-layout" style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>Loading...</div>;
  }

  return (
    <div className="dashboard-layout animate-fade-in">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Shield size={24} color="var(--color-primary)" />
            <span>Focus Guard</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
            {sidebarItems.map((item, index) => (
              <div
                key={index}
                className={`sidebar-item ${item.active ? 'active' : ''}`}
                onClick={() => item.route && navigate(item.route)}
                style={{ cursor: item.route ? 'pointer' : 'default' }}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}
          </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">{user?.email?.[0]?.toUpperCase() || 'U'}</div>
            <div className="user-info">
              <span className="user-name" style={{textOverflow: 'ellipsis', overflow: 'hidden'}}>{user?.email?.split('@')[0] || 'User'}</span>
              <span className="user-plan">Pro Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
          {!embedded && (
            <button onClick={onClose} className="btn btn-secondary close-btn">← Back</button>
          )}
        </header>

        <div className="dashboard-content">
          {/* Top Cards */}
          <div className="metrics-grid">
            <div className="metric-card" style={{background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), transparent)'}}>
              <h3 className="metric-title" style={{color: 'var(--color-primary)'}}>Focus Score</h3>
              <div className="metric-value">
                <h2 style={{color: 'var(--color-primary)'}}>{metrics.focusScore}%</h2>
                <span className="trend positive"><ArrowUpRight size={16} /></span>
              </div>
            </div>

            <div className="metric-card">
              <h3 className="metric-title">Today's Focus Time</h3>
              <div className="metric-value">
                <h2>{formatHours(metrics.todayFocusTime)}</h2>
                <span className="trend positive"><ArrowUpRight size={16} /></span>
              </div>
            </div>
            
            <div className="metric-card">
              <h3 className="metric-title">Average Focus Time</h3>
              <div className="metric-value">
                <h2>{formatHours(metrics.averageFocusTime)}</h2>
                <span className="trend neutral"><LayoutDashboard size={16} /></span>
              </div>
            </div>

            <div className="metric-card">
              <h3 className="metric-title">Longest Session</h3>
              <div className="metric-value">
                <h2>{formatHours(metrics.longestSession)}</h2>
                <span className="trend positive"><Trophy size={16} color="#f59e0b" /></span>
              </div>
            </div>

            <div className="metric-card">
              <h3 className="metric-title">Current Streak</h3>
              <div className="metric-value">
                <h2>{metrics.currentStreak} Days</h2>
                <span className="trend positive"><Flame size={16} color="#f97316" /></span>
              </div>
            </div>

            <div className="metric-card">
              <h3 className="metric-title">Monthly Focus</h3>
              <div className="metric-value">
                <h2 className="text-accent">{formatHours(metrics.monthlyFocusTime)}</h2>
                <span className="trend positive"><ArrowUpRight size={16} /></span>
              </div>
            </div>
          </div>

          {/* Charts Area */}
          <div className="charts-grid">
            <div className="chart-card span-2">
              <div className="chart-header">
                <h3>Weekly Trend</h3>
              </div>
              <div className="mock-line-chart">
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="line-chart-svg">
                  {/* Distractions Line (Red) */}
                  <path d={`${calculateSvgPath('distraction')} L100,40 L0,40 Z`} fill="rgba(239, 68, 68, 0.05)" />
                  <path d={calculateSvgPath('distraction')} fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 2" />
                  
                  {/* Focus Line (Blue) */}
                  <path d={`${calculateSvgPath('duration')} L100,40 L0,40 Z`} fill="rgba(37,99,235,0.1)" />
                  <path d={calculateSvgPath('duration')} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="x-axis">
                  {weeklyAnalytics.map((w, i) => {
                    const date = new Date(w.date);
                    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                    return <span key={i}>{days[date.getDay()]}</span>;
                  })}
                </div>
              </div>
            </div>

            <div className="chart-card">
              <div className="chart-header">
                <h3>Most Distracting Sites</h3>
              </div>
              <div className="bar-chart-list">
                {usage.length === 0 ? (
                  <div style={{color: '#94A3B8', fontSize: '14px', padding: '16px'}}>No data for today.</div>
                ) : usage.map((site, index) => {
                  const maxTime = Math.max(...usage.map(u => u.timeSpent), 1);
                  const percentage = (site.timeSpent / maxTime) * 100;
                  const colors = ['#ef4444', '#3b82f6', '#f97316', '#ec4899', '#8b5cf6'];
                  return (
                    <div className="bar-row" key={index}>
                      <div className="bar-label">{site.domain}</div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${percentage}%`, backgroundColor: colors[index % colors.length] }}></div>
                      </div>
                      <div className="bar-value">{formatHours(site.timeSpent)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Grid for Missing UI Elements added seamlessly */}
          <div className="charts-grid" style={{marginTop: '24px'}}>
            <div className="chart-card">
              <div className="chart-header">
                <h3>Achievements</h3>
                <Trophy size={18} color="#f59e0b" />
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px'}}>
                {achievements.length === 0 ? (
                  <div style={{color: '#94A3B8', fontSize: '14px'}}>Keep focusing to unlock achievements!</div>
                ) : achievements.map((ach, i) => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#0F172A', borderRadius: '12px'}}>
                    <div style={{background: 'rgba(245,158,11,0.1)', padding: '8px', borderRadius: '8px', display: 'flex'}}>
                      <Trophy size={16} color="#f59e0b" />
                    </div>
                    <div>
                      <div style={{fontSize: '14px', fontWeight: 600, color: 'white'}}>{ach.title}</div>
                      <div style={{fontSize: '12px', color: '#94A3B8'}}>Unlocked {new Date(ach.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="chart-card span-2">
              <div className="chart-header">
                <h3>Recent Activity & Notifications</h3>
                <Bell size={18} color="#38bdf8" />
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px'}}>
                {notifications.length === 0 ? (
                  <div style={{color: '#94A3B8', fontSize: '14px'}}>No recent activity.</div>
                ) : notifications.map((notif, i) => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#0F172A', borderRadius: '12px', borderLeft: notif.read ? 'none' : '3px solid #38bdf8'}}>
                    <div style={{background: 'rgba(56,189,248,0.1)', padding: '8px', borderRadius: '8px', display: 'flex'}}>
                      {notif.type === 'alert' ? <ShieldAlert size={16} color="#ef4444" /> : <Clock size={16} color="#38bdf8" />}
                    </div>
                    <div style={{flex: 1}}>
                      <div style={{fontSize: '14px', fontWeight: 500, color: 'white'}}>{notif.message}</div>
                      <div style={{fontSize: '12px', color: '#94A3B8'}}>{new Date(notif.date).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
