import { API_BASE_URL } from './config.js';
import { Storage } from '../storage/index.js';

const BASE_URL = `${API_BASE_URL}/auth`;

export const authApi = {
  login: async (credentials) => {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  },
  
  register: async (userData) => {
    const res = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Signup failed');
    return data;
  },
  
  logout: async () => {
    // Normally uses HttpOnly cookie for refresh token, so just calling endpoint
    const res = await fetch(`${BASE_URL}/logout`, { method: 'POST' });
    if (!res.ok) throw new Error('Logout failed');
  },
  
  getCurrentUser: async (token) => {
    const res = await fetch(`${BASE_URL}/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch user');
    return await res.json();
  }
};
