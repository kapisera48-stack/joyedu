'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getDashboardRoute, PUBLIC_ROUTES } from '@/lib/routes';
import type { ActiveRole } from '@/types';

interface RoleGuardProps {
  allowedRoles: ActiveRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.replace(PUBLIC_ROUTES.login);
      return;
    }

    if (!allowedRoles.includes(user.activeRole)) {
      router.replace(getDashboardRoute(user.activeRole));
    }
  }, [isAuthenticated, user, allowedRoles, router]);

  if (!isAuthenticated || !user) {
    return null;
  }

  if (!allowedRoles.includes(user.activeRole)) {
    return null;
  }

  return <>{children}</>;
}
