export const ADMIN_ROUTES = {
  dashboard: '/admin',
  users: '/admin/users',
  courses: '/admin/courses',
  analytics: '/admin/analytics',
  payouts: '/admin/payouts',
  challenges: '/admin/challenges',
  auditLogs: '/admin/audit-logs',
  featureFlags: '/admin/feature-flags',
  settings: '/admin/settings',
  payments: '/admin/payments',
  refunds: '/admin/payments/refunds',
} as const;

export type AdminRoute = (typeof ADMIN_ROUTES)[keyof typeof ADMIN_ROUTES];
