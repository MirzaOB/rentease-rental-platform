import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      fetchMe: async () => {
        if (!get().token) return null;
        try {
          const res = await api.get('/auth/me');
          set({ user: res.data.data });
          return res.data.data;
        } catch {
          set({ user: null, token: null });
          return null;
        }
      },
    }),
    { name: 'rentease-auth' }
  )
);

export default useAuthStore;
