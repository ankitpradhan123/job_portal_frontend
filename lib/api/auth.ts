import client from './client';
import type { User, UserPreferences, UserProfile } from '@/lib/types/user';

type UpdateMePayload = Omit<Partial<User>, 'profile'> & { profile?: Partial<UserProfile> };

export interface LoginResponse {
  user: User;
  access: string;
  refresh: string;
}

export const authApi = {
  googleLogin: (id_token: string) =>
    client.post<LoginResponse>('/api/auth/google/', { id_token }),

  logout: (refresh: string) =>
    client.post('/api/auth/logout/', { refresh }),

  getMe: () =>
    client.get<User>('/api/auth/me/'),

  updateMe: (data: UpdateMePayload) =>
    client.patch<User>('/api/auth/me/', data),

  getPreferences: () =>
    client.get<UserPreferences>('/api/auth/preferences/'),

  updatePreferences: (data: Partial<UserPreferences>) =>
    client.patch<UserPreferences>('/api/auth/preferences/', data),
};
