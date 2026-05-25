export { STUDENT_ROUTES } from './student.routes';
export { TEACHER_ROUTES } from './teacher.routes';
export { ADMIN_ROUTES } from './admin.routes';

export const PUBLIC_ROUTES = {
  home: '/',
  courses: '/courses',
  courseDetail: (slug: string) => `/courses/${slug}` as const,
  playground: '/playground',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  verifyEmail: '/verify-email',
} as const;
