import { API_BASE_URL } from './config.js';
import { Storage } from '../storage/index.js';

const BASE_URL = `${API_BASE_URL}/dashboard`;

const fetchWithAuth = async (endpoint, options = {}) => {
  const { token } = await Storage.get('token');
  if (!token) throw new Error('No auth token');

  const headers = { 
    'Authorization': `Bearer ${token}`,
    ...options.headers 
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });
  if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
  return await res.json();
};

export const dashboardApi = {
  getMetrics: () => fetchWithAuth('/metrics'),
  getUsage: () => fetchWithAuth('/usage'),
  getWeeklyAnalytics: () => fetchWithAuth('/analytics/weekly'),
  getAchievements: () => fetchWithAuth('/achievements'),
  getNotifications: () => fetchWithAuth('/notifications'),
  syncSession: (duration, score) => fetchWithAuth('/sync-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ duration, score })
  }),
  syncUsage: (domain, timeSpent) => fetchWithAuth('/sync-usage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ domain, timeSpent })
  })
};
