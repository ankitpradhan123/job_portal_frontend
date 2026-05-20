import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/lib/store/authStore';
import type { User, UserPreferences, UserProfile } from '@/lib/types/user';

export function useMe() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authApi.getMe().then((r) => r.data),
    enabled: !!accessToken,
  });
}

export function usePreferences() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['auth', 'preferences'],
    queryFn: () => authApi.getPreferences().then((r) => r.data),
    enabled: !!accessToken,
  });
}

export function useUpdateMe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Partial<User>, 'profile'> & { profile?: Partial<UserProfile> }) =>
      authApi.updateMe(data).then((r) => r.data),
    onSuccess: (data) => {
      qc.setQueryData(['auth', 'me'], data);
      useAuthStore.getState().login(
        data,
        useAuthStore.getState().accessToken!,
        useAuthStore.getState().refreshToken!
      );
    },
  });
}

export function useUpdatePreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<UserPreferences>) =>
      authApi.updatePreferences(data).then((r) => r.data),
    onSuccess: (data) => {
      qc.setQueryData(['auth', 'preferences'], data);
    },
  });
}
