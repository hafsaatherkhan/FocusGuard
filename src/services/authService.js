import { authApi } from '../api/auth.js';
import { Storage } from '../storage/index.js';

// Authentication Business Logic
export const authService = {
  login: async (credentials) => {
    const data = await authApi.login(credentials);
    await Storage.set({ 
      token: data.accessToken,
      user: data.user 
    });
    return data.user;
  },
  
  register: async (userData) => {
    return await authApi.register(userData);
  },
  
  logout: async () => {
    await authApi.logout().catch(console.error); // Ignore errors
    await Storage.set({ token: null, user: null });
  },
  
  checkSession: async () => {
    const { token } = await Storage.get('token');
    if (!token) return null;
    try {
      const user = await authApi.getCurrentUser(token);
      await Storage.set({ user });
      return user;
    } catch (e) {
      await Storage.set({ token: null, user: null });
      return null;
    }
  }
};
