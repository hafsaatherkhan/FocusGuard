import { API_BASE_URL } from './config.js';
import { Storage } from '../storage/index.js';

const BASE_URL = `${API_BASE_URL}/blocklist`;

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

export const blocklistApi = {
  getBlocklist: () => fetchWithAuth('/'),
  addDomain: (domain, limit) => fetchWithAuth('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ domain, limit })
  }),
  removeDomain: (domain) => fetchWithAuth(`/${domain}`, {
    method: 'DELETE'
  }),
};
