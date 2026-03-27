import { create } from 'zustand';
import api from '../api/client';

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('token'),
  user: null,
  profile: null,
  loading: false,

  setToken: (token) => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    set({ token });
  },

  register: async (email, password) => {
    const { data } = await api.post('/auth/register', { email, password });
    get().setToken(data.access_token);
    return data;
  },

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    get().setToken(data.access_token);
    return data;
  },

  fetchUser: async () => {
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data });
      return data;
    } catch {
      get().setToken(null);
      set({ user: null });
    }
  },

  fetchProfile: async () => {
    try {
      const { data } = await api.get('/profile/');
      set({ profile: data });
      return data;
    } catch {
      return null;
    }
  },

  onboard: async (payload) => {
    const { data } = await api.post('/profile/onboard', payload);
    set({ profile: data });
    return data;
  },

  updateProfile: async (payload) => {
    const { data } = await api.put('/profile/', payload);
    set({ profile: data });
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, profile: null });
  },

  isLoggedIn: () => !!get().token,
}));

export default useAuthStore;
