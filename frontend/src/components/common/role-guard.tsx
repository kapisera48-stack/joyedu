'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Skeleton } from '@/components/ui/skeleton';
import { STUDENT_ROUTES, TEACHER_ROUTES, ADMIN_ROUTES, PUBLIC_ROUTES } from '@/lib/routes';
import type { ActiveRole } from '@/types';

function getRoleFromPath(pathname: string): ActiveRole | null {
  if (pathname.startsWith('/admin')) return 'ADMIN';
  if (pathname.startsWith('/teacher')) return 'TEACHER';
  if (pathname.startsWith('/student')) return 'STUDENT';
  return null;
}

function getDashboardForRole(role: ActiveRole): string {
  switch (role) {
    case 'ADMIN':
      return ADMIN_ROUTES.dashboard;
    case 'TEACHER':
      return TEACHER_ROUTES.dashboard;
    default:
      return STUDENT_ROUTES.dashboard;
  }
}

export function RoleGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, authInitialized } = useAuthStore();

  useEffect(() => {
    if (!authInitialized) return;

    if (!isAuthenticated || !user) {
      router.replace(PUBLIC_ROUTES.login);
      return;
    }

    const requiredRole = getRoleFromPath(pathname);
    if (requiredRole && user.activeRole !== requiredRole) {
      router.replace(getDashboardForRole(user.activeRole));
    }
  }, [authInitialized, isAuthenticated, user, pathname, router]);

  if (!authInitialized) {
    return (
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const requiredRole = getRoleFromPath(pathname);
  if (requiredRole && user.activeRole !== requiredRole) {
    return null;
  }

  return <>{children}</>;
}
