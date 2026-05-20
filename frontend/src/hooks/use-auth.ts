'use client';

import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api';
import type { AuthResponse } from '@/types';

export function useAuth() {
  const { user, accessToken, isAuthenticated, setAuth, logout: clearAuth } = useAuthStore();

  const login = async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    setAuth(res.user, res.accessToken);
    return res;
  };

  const register = async (data: {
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
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', undefined, { token: accessToken || undefined });
    } catch {
      // ignore
    }
    clearAuth();
  };

  const switchRole = async (role: 'STUDENT' | 'TEACHER' | 'ADMIN') => {
    const res = await api.post<AuthResponse>('/auth/switch-role', { role }, { token: accessToken || undefined });
    setAuth(res.user, res.accessToken);
    return res;
  };

  return {
    user,
    accessToken,
    isAuthenticated,
    login,
    register,
    logout,
    switchRole,
  };
}
