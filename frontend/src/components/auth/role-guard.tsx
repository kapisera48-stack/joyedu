'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useAuthStore } from '@/store/auth-store';
import { getDashboardRoute, PUBLIC_ROUTES } from '@/lib/routes';
import type { ActiveRole } from '@/types';

interface RoleGuardProps {
  allowedRoles: ActiveRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isAuthenticated } = useAuth();
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const router = useRouter();

  useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthenticated || !user) {
      router.replace(PUBLIC_ROUTES.login);
      return;
    }

    if (!allowedRoles.includes(user.activeRole)) {
      router.replace(getDashboardRoute(user.activeRole));
    }
  }, [hasHydrated, isAuthenticated, user, allowedRoles, router]);

  if (!hasHydrated) {
    return null;
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  if (!allowedRoles.includes(user.activeRole)) {
    return null;
  }

  return <>{children}</>;
}
