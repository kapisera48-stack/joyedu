import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, ActiveRole } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  authInitialized: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setUser: (user: User) => void;
  switchRole: (role: ActiveRole) => void;
  logout: () => void;
  setInitialized: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      authInitialized: false,
      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true }),
      setUser: (user) => set({ user }),
      switchRole: (role) =>
        set((state) => ({
          user: state.user ? { ...state.user, activeRole: role } : null,
        })),
      logout: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        }),
      setInitialized: () => set({ authInitialized: true }),
    }),
    {
      name: 'joyedu-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (state.accessToken) {
            try {
              const payload = JSON.parse(
                atob(state.accessToken.split('.')[1]),
              );
              if (payload.exp * 1000 < Date.now()) {
                state.logout();
              }
            } catch {
              state.logout();
            }
          }
          state.setInitialized();
        }
      },
    },
  ),
);
