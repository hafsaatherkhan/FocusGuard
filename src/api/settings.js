import { API_BASE_URL } from './config.js';
import { Storage } from '../storage/index.js';

const BASE_URL = `${API_BASE_URL}/settings`;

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
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Failed to fetch ${endpoint}`);
  }
  return await res.json();
};

export const settingsApi = {
  getSettings: () => fetchWithAuth('/'),
  updateSettings: (payload) => fetchWithAuth('/', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
};
