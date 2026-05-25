export const TEACHER_ROUTES = {
  dashboard: '/teacher',
  courses: '/teacher/courses',
  newCourse: '/teacher/courses/new',
  editCourse: (id: string) => `/teacher/courses/${id}` as const,
  analytics: '/teacher/analytics',
  revenue: '/teacher/revenue',
  students: '/teacher/students',
  messages: '/teacher/messages',
  settings: '/teacher/settings',
} as const;
