export { STUDENT_ROUTES } from './student.routes';
export { TEACHER_ROUTES } from './teacher.routes';
export { ADMIN_ROUTES } from './admin.routes';

export const PUBLIC_ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  verifyEmail: '/verify-email',
  courses: '/courses',
  courseDetail: (slug: string) => `/courses/${slug}`,
  playground: '/playground',
} as const;

export function getDashboardRoute(activeRole: string): string {
  switch (activeRole) {
    case 'TEACHER':
      return '/teacher';
    case 'ADMIN':
      return '/admin';
    default:
      return '/student';
  }
}
