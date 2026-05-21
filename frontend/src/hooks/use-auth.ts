'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api';
import { getDashboardRoute, PUBLIC_ROUTES } from '@/lib/routes';
import type { AuthResponse } from '@/types';

export function useAuth() {
  const { user, accessToken, refreshToken: storedRefreshToken, isAuthenticated, setAuth, logout: clearAuth } = useAuthStore();
  const router = useRouter();

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    if ('requiresTwoFactor' in res) {
      return res;
    }
    setAuth(res.user, res.accessToken, res.refreshToken);
    return res;
  }, [setAuth]);

  const register = useCallback(async (data: {
    email: string;
    username: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    const res = await api.post<{ user: AuthResponse['user']; verificationToken: string }>(
      '/auth/register',
      data,
    );
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', undefined, { token: accessToken || undefined });
    } catch {
      // always clear local state even if server call fails
    }
    clearAuth();
    router.replace(PUBLIC_ROUTES.login);
  }, [accessToken, clearAuth, router]);

  const refreshAccessToken = useCallback(async () => {
    if (!storedRefreshToken) {
      clearAuth();
      return null;
    }
    try {
      const res = await api.post<{ accessToken: string; refreshToken: string }>(
        '/auth/refresh',
        { refreshToken: storedRefreshToken },
      );
      useAuthStore.getState().setTokens(res.accessToken, res.refreshToken);
      return res.accessToken;
    } catch {
      clearAuth();
      return null;
    }
  }, [storedRefreshToken, clearAuth]);

  const switchRole = useCallback(async (role: 'STUDENT' | 'TEACHER' | 'ADMIN') => {
    const res = await api.post<AuthResponse>('/auth/switch-role', { role }, { token: accessToken || undefined });
    setAuth(res.user, res.accessToken, res.refreshToken);
    router.replace(getDashboardRoute(role));
    return res;
  }, [accessToken, setAuth, router]);

  return {
    user,
    accessToken,
    isAuthenticated,
    login,
    register,
    logout,
    switchRole,
    refreshAccessToken,
  };
}
