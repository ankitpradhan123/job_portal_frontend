'use client';

import { create } from 'zustand';
import type { User } from '@/lib/types/user';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (user: User, access: string, refresh: string) => void;
  logout: () => void;
  setAccessToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,

  login: (user, access, refresh) => {
    set({ user, accessToken: access, refreshToken: refresh });
    if (typeof document !== 'undefined') {
      document.cookie = `access_token=${access}; path=/; max-age=3600; SameSite=Lax`;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('refresh_token', refresh);
    }
  },

  logout: () => {
    set({ user: null, accessToken: null, refreshToken: null });
    if (typeof document !== 'undefined') {
      document.cookie = 'access_token=; path=/; max-age=0';
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('refresh_token');
    }
  },

  setAccessToken: (token) => {
    set({ accessToken: token });
    if (typeof document !== 'undefined') {
      document.cookie = `access_token=${token}; path=/; max-age=3600; SameSite=Lax`;
    }
  },
}));
